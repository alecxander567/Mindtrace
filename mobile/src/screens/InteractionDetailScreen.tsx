import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { deleteInteraction, getInteraction } from "../api/interactions.api";
import { analyzeInteraction } from "../api/analysis.api";
import { generateQuestions } from "../api/questions.api";
import { BackLink } from "../components/BackLink";
import { Button } from "../components/Button";
import { ConfirmModal } from "../components/ConfirmModal";
import { ErrorNotice } from "../components/ErrorNotice";
import { LoadingState } from "../components/LoadingState";
import { Screen } from "../components/Screen";
import { useAuth } from "../features/auth/useAuth";
import { useAlert } from "../features/alerts/useAlert";
import type { PeopleStackParamList } from "../navigation/types";
import { createThemedStyles, radius, spacing, typography } from "../theme";
import type { Interaction } from "../types/domain";
import { CHANNEL_LABELS } from "../types/domain";
import { formatShortDate } from "../utils/date";

type Props = NativeStackScreenProps<PeopleStackParamList, "InteractionDetail">;

export function InteractionDetailScreen({ route, navigation }: Props) {
  const { interactionId } = route.params;
  const { withAuth } = useAuth();
  const { runWithFeedback } = useAlert();
  const styles = useStyles();

  const [interaction, setInteraction] = useState<Interaction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const load = useCallback(async (): Promise<void> => {
    setError(null);
    try {
      setInteraction(await withAuth((token) => getInteraction(token, interactionId)));
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Could not load this interaction.",
      );
    }
  }, [interactionId, withAuth]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function handleGenerate(): Promise<void> {
    const result = await runWithFeedback(
      () => withAuth((token) => generateQuestions(token, interactionId)),
      {
        loading: "Generating questions...",
        success: {
          title: "Questions generated",
          message: "New clarifying questions are ready.",
        },
        errorTitle: "Could not generate questions",
      },
    );

    if (result.ok) {
      setInteraction((current) =>
        current ? { ...current, questions: result.value, status: "pending" } : current,
      );
    }
  }

  async function handleAnalyze(): Promise<void> {
    const result = await runWithFeedback(
      () => withAuth((token) => analyzeInteraction(token, interactionId)),
      {
        loading: "Analyzing the interaction...",
        success: {
          title: "Analysis ready",
          message: "A new report version was generated.",
        },
        errorTitle: "Could not analyze the interaction",
      },
    );

    if (result.ok && interaction) {
      navigation.navigate("Report", { interactionId });
    }
  }

  async function handleDelete(): Promise<void> {
    const result = await runWithFeedback(
      () => withAuth((token) => deleteInteraction(token, interactionId)),
      {
        loading: "Deleting interaction...",
        success: {
          title: "Interaction deleted",
          message: "The interaction and its reports and observations were deleted.",
        },
        errorTitle: "Could not delete the interaction",
      },
    );

    if (result.ok) {
      setConfirmingDelete(false);
      navigation.goBack();
    }
  }

  if (!interaction && !error) {
    return (
      <Screen>
        <LoadingState message="Loading interaction..." />
      </Screen>
    );
  }

  const questions = interaction?.questions ?? [];

  return (
    <Screen scroll>
      <BackLink onPress={() => navigation.goBack()} />

      {error ? <ErrorNotice message={error} /> : null}

      {interaction ? (
        <>
          <Text style={styles.title}>
            {formatShortDate(interaction.occurredAt)} ·{" "}
            {CHANNEL_LABELS[interaction.interactionChannel]}
          </Text>
          <Text style={styles.meta}>Status: {interaction.status}</Text>

          {interaction.context ? <Section label="Context" text={interaction.context} /> : null}
          <Section label="What happened" text={interaction.initialObservation} />
          {interaction.detailedNarrative ? (
            <Section label="Detailed narrative" text={interaction.detailedNarrative} />
          ) : null}
          {interaction.userReflection ? (
            <Section label="How you felt" text={interaction.userReflection} />
          ) : null}
          {interaction.userInterpretation ? (
            <Section label="Your interpretation" text={interaction.userInterpretation} />
          ) : null}

          <Text style={styles.sectionTitle}>Clarifying questions</Text>
          {questions.length === 0 ? (
            <>
              <Text style={styles.muted}>
                No questions yet. Generate a few neutral follow-ups from your observation.
              </Text>
              <Button label="Generate questions" onPress={() => void handleGenerate()} />
            </>
          ) : (
            <>
              {questions.map((question) => (
                <View key={question.id} style={styles.question}>
                  <Text style={styles.questionText}>{question.questionText}</Text>
                  <Text style={styles.answerText}>
                    {question.answer?.answerText ?? "No answer yet"}
                  </Text>
                </View>
              ))}
              <Button
                label="Answer questions"
                onPress={() => navigation.navigate("Questions", { interactionId })}
              />
            </>
          )}

          <Text style={styles.sectionTitle}>Analyze the interaction</Text>
          <Text style={styles.muted}>
            Mindtrace evaluates the behavior you described and turns it into a detailed
            report. Your answers are included.
          </Text>
          {interaction.status === "analyzed" ? (
            <Button
              label="View latest report"
              onPress={() => navigation.navigate("Report", { interactionId })}
            />
          ) : (
            <Button
              label="Analyze interaction"
              onPress={() => void handleAnalyze()}
            />
          )}

          <View style={styles.actions}>
            <Button
              label="Edit interaction"
              variant="secondary"
              onPress={() =>
                navigation.navigate("InteractionForm", {
                  personId: interaction.personProfileId,
                  interactionId,
                })
              }
            />
            <Button
              label="Delete interaction"
              variant="ghost"
              onPress={() => setConfirmingDelete(true)}
            />
          </View>
        </>
      ) : null}

      <ConfirmModal
        visible={confirmingDelete}
        title="Delete interaction?"
        message="This permanently deletes the interaction, its questions, answers, observations, and reports."
        confirmLabel="Delete"
        destructive
        onCancel={() => setConfirmingDelete(false)}
        onConfirm={() => void handleDelete()}
      />
    </Screen>
  );
}

function Section({ label, text }: { label: string; text: string }) {
  const styles = useStyles();

  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>{label}</Text>
      <Text style={styles.sectionText}>{text}</Text>
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
  title: {
    ...typography.title,
    color: colors.neutral.textPrimary,
  },
  meta: {
    ...typography.caption,
    color: colors.neutral.textSecondary,
    textTransform: "capitalize",
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionLabel: {
    ...typography.caption,
    color: colors.neutral.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: spacing.xs,
  },
  sectionText: {
    ...typography.body,
    color: colors.neutral.textPrimary,
  },
  sectionTitle: {
    ...typography.heading,
    color: colors.neutral.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  muted: {
    ...typography.body,
    color: colors.neutral.textSecondary,
    marginBottom: spacing.lg,
  },
  question: {
    backgroundColor: colors.neutral.surface,
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  questionText: {
    ...typography.label,
    color: colors.neutral.textPrimary,
  },
  answerText: {
    ...typography.body,
    color: colors.neutral.textSecondary,
    marginTop: spacing.xs,
  },
  actions: {
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  }),
);

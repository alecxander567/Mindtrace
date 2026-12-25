import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { analyzeSelfReflection } from "../api/self-reflection-analysis.api";
import { generateSelfReflectionQuestions } from "../api/self-reflection-questions.api";
import {
  deleteSelfReflection,
  getSelfReflection,
} from "../api/self-reflections.api";
import { BackLink } from "../components/BackLink";
import { Button } from "../components/Button";
import { ConfirmModal } from "../components/ConfirmModal";
import { ErrorNotice } from "../components/ErrorNotice";
import { LoadingState } from "../components/LoadingState";
import { Screen } from "../components/Screen";
import { useAuth } from "../features/auth/useAuth";
import { useAlert } from "../features/alerts/useAlert";
import type { SelfReflectionStackParamList } from "../navigation/types";
import { createThemedStyles, radius, spacing, typography } from "../theme";
import type { SelfReflection } from "../types/domain";
import { ENERGY_LABELS, MOOD_LABELS } from "../types/domain";
import { formatShortDate } from "../utils/date";

type Props = NativeStackScreenProps<
  SelfReflectionStackParamList,
  "SelfReflectionDetail"
>;

export function SelfReflectionDetailScreen({ route, navigation }: Props) {
  const { reflectionId } = route.params;
  const { withAuth } = useAuth();
  const { runWithFeedback } = useAlert();
  const styles = useStyles();

  const [reflection, setReflection] = useState<SelfReflection | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const load = useCallback(async (): Promise<void> => {
    setError(null);
    try {
      setReflection(
        await withAuth((token) => getSelfReflection(token, reflectionId)),
      );
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load this reflection.",
      );
    }
  }, [reflectionId, withAuth]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function handleGenerate(): Promise<void> {
    const result = await runWithFeedback(
      () =>
        withAuth((token) =>
          generateSelfReflectionQuestions(token, reflectionId),
        ),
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
      setReflection((current) =>
        current ? { ...current, questions: result.value, status: "pending" } : current,
      );
    }
  }

  async function handleAnalyze(): Promise<void> {
    const result = await runWithFeedback(
      () => withAuth((token) => analyzeSelfReflection(token, reflectionId)),
      {
        loading: "Reflecting on your entry...",
        success: {
          title: "Reflection ready",
          message: "A new report version was generated.",
        },
        errorTitle: "Could not analyze the reflection",
      },
    );

    if (result.ok) {
      navigation.navigate("SelfReflectionReport", { reflectionId });
    }
  }

  async function handleDelete(): Promise<void> {
    const result = await runWithFeedback(
      () => withAuth((token) => deleteSelfReflection(token, reflectionId)),
      {
        loading: "Deleting reflection...",
        success: {
          title: "Reflection deleted",
          message: "The reflection and its questions and reports were deleted.",
        },
        errorTitle: "Could not delete the reflection",
      },
    );

    if (result.ok) {
      setConfirmingDelete(false);
      navigation.goBack();
    }
  }

  if (!reflection && !error) {
    return (
      <Screen>
        <LoadingState message="Loading reflection..." />
      </Screen>
    );
  }

  const questions = reflection?.questions ?? [];
  const moodEnergy = reflection
    ? [
        reflection.mood ? MOOD_LABELS[reflection.mood] : null,
        reflection.energy ? ENERGY_LABELS[reflection.energy] : null,
      ]
        .filter(Boolean)
        .join(" · ")
    : "";

  return (
    <Screen scroll>
      <BackLink onPress={() => navigation.goBack()} />

      {error ? <ErrorNotice message={error} /> : null}

      {reflection ? (
        <>
          <Text style={styles.title}>
            {formatShortDate(reflection.occurredAt)}
            {moodEnergy ? ` · ${moodEnergy}` : ""}
          </Text>
          <Text style={styles.meta}>Status: {reflection.status}</Text>

          {reflection.context ? (
            <Section label="Context" text={reflection.context} />
          ) : null}
          <Section label="What happened" text={reflection.whatHappened} />
          {reflection.howIFelt ? (
            <Section label="How you felt" text={reflection.howIFelt} />
          ) : null}
          {reflection.detailedNarrative ? (
            <Section label="Detailed narrative" text={reflection.detailedNarrative} />
          ) : null}
          {reflection.interpretation ? (
            <Section label="Your interpretation" text={reflection.interpretation} />
          ) : null}

          <Text style={styles.sectionTitle}>Clarifying questions</Text>
          {questions.length === 0 ? (
            <>
              <Text style={styles.muted}>
                No questions yet. Generate a few neutral follow-ups about your
                experience and how it felt.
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
                onPress={() =>
                  navigation.navigate("SelfReflectionQuestions", { reflectionId })
                }
              />
            </>
          )}

          <Text style={styles.sectionTitle}>Reflect on this entry</Text>
          <Text style={styles.muted}>
            Mindtrace looks back at what you described and how you felt, and
            explores possible explanations with you. Your answers are included.
          </Text>
          {reflection.status === "analyzed" ? (
            <Button
              label="View latest report"
              onPress={() =>
                navigation.navigate("SelfReflectionReport", { reflectionId })
              }
            />
          ) : (
            <Button
              label="Analyze reflection"
              onPress={() => void handleAnalyze()}
            />
          )}

          <View style={styles.actions}>
            <Button
              label="Edit reflection"
              variant="secondary"
              onPress={() =>
                navigation.navigate("SelfReflectionForm", { reflectionId })
              }
            />
            <Button
              label="Delete reflection"
              variant="ghost"
              onPress={() => setConfirmingDelete(true)}
            />
          </View>
        </>
      ) : null}

      <ConfirmModal
        visible={confirmingDelete}
        title="Delete reflection?"
        message="This permanently deletes the reflection, its questions, answers, and reports."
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

import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  followUpSelfReflectionQuestions,
  generateSelfReflectionQuestions,
  listSelfReflectionQuestions,
  saveSelfReflectionAnswers,
} from "../api/self-reflection-questions.api";
import { BackLink } from "../components/BackLink";
import { Button } from "../components/Button";
import { ErrorNotice } from "../components/ErrorNotice";
import { LoadingState } from "../components/LoadingState";
import { Screen } from "../components/Screen";
import { TextField } from "../components/TextField";
import { useAlert } from "../features/alerts/useAlert";
import { useAuth } from "../features/auth/useAuth";
import type { SelfReflectionStackParamList } from "../navigation/types";
import { createThemedStyles, radius, spacing, typography } from "../theme";
import type { SelfReflectionQuestion } from "../types/domain";

type Props = NativeStackScreenProps<
  SelfReflectionStackParamList,
  "SelfReflectionQuestions"
>;

export function SelfReflectionQuestionsScreen({ route, navigation }: Props) {
  const { reflectionId } = route.params;
  const { withAuth } = useAuth();
  const { showAlert, runWithFeedback } = useAlert();
  const styles = useStyles();

  const [questions, setQuestions] = useState<SelfReflectionQuestion[] | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const applyQuestions = useCallback((next: SelfReflectionQuestion[]): void => {
    setQuestions(next);
    setAnswers((current) => {
      const merged: Record<string, string> = {};
      for (const question of next) {
        merged[question.id] = current[question.id] ?? question.answer?.answerText ?? "";
      }
      return merged;
    });
  }, []);

  const load = useCallback(async (): Promise<void> => {
    setError(null);
    try {
      applyQuestions(
        await withAuth((token) =>
          listSelfReflectionQuestions(token, reflectionId),
        ),
      );
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Could not load questions.",
      );
    }
  }, [applyQuestions, reflectionId, withAuth]);

  useEffect(() => {
    void load();
  }, [load]);

  function handleGenerate(): void {
    void (async () => {
      const result = await runWithFeedback(
        () =>
          withAuth((token) =>
            generateSelfReflectionQuestions(token, reflectionId),
          ),
        {
          loading: "Generating questions...",
          success: {
            title: "Questions generated",
            message: "New clarifying questions are ready to answer.",
          },
          errorTitle: "Could not generate questions",
        },
      );
      if (result.ok) {
        applyQuestions(result.value);
      }
    })();
  }

  function handleSave(): void {
    const entries = Object.entries(answers)
      .map(([questionId, answerText]) => ({ questionId, answerText: answerText.trim() }))
      .filter((entry) => entry.answerText.length > 0);

    if (entries.length === 0) {
      showAlert({
        title: "Nothing to save",
        message: "Answer at least one question first.",
        tone: "info",
      });
      return;
    }

    void (async () => {
      const result = await runWithFeedback(
        () =>
          withAuth((token) =>
            saveSelfReflectionAnswers(token, reflectionId, entries),
          ),
        {
          loading: "Saving answers...",
          success: { title: "Answers saved", message: "Your answers were saved." },
          errorTitle: "Could not save answers",
        },
      );
      if (result.ok) {
        applyQuestions(result.value);
      }
    })();
  }

  function handleFollowUp(): void {
    void (async () => {
      const result = await runWithFeedback(
        () =>
          withAuth((token) =>
            followUpSelfReflectionQuestions(token, reflectionId),
          ),
        {
          loading: "Adding follow-up questions...",
          success: {
            title: "Follow-up questions added",
            message: "More clarifying questions were appended.",
          },
          errorTitle: "Could not add follow-up questions",
        },
      );
      if (result.ok) {
        applyQuestions(result.value);
      }
    })();
  }

  if (questions === null && !error) {
    return (
      <Screen>
        <LoadingState message="Loading questions..." />
      </Screen>
    );
  }

  // Once every question has a saved answer, saving again is a no-op: show the
  // button as completed/disabled until an answer changes or follow-up
  // questions (unanswered) are appended.
  const questionList = questions ?? [];
  const allAnswered =
    questionList.length > 0 &&
    questionList.every((question) => Boolean(question.answer?.answerText?.trim()));
  const hasUnsavedChanges = questionList.some(
    (question) =>
      (answers[question.id] ?? "").trim() !==
      (question.answer?.answerText ?? "").trim(),
  );
  const answersSaved = allAnswered && !hasUnsavedChanges;

  return (
    <Screen scroll>
      <BackLink onPress={() => navigation.goBack()} />
      <Text style={styles.title}>Clarifying questions</Text>
      <Text style={styles.subtitle}>
        Answer what you can. Skipped questions stay unanswered and are treated as uncertainty.
      </Text>

      {error ? (
        <View style={styles.errorBlock}>
          <ErrorNotice message={error} />
          <Button label="Retry" variant="secondary" onPress={() => void load()} />
        </View>
      ) : null}

      {questions && questions.length === 0 ? (
        <>
          <Text style={styles.muted}>No questions yet.</Text>
          <Button label="Generate questions" onPress={handleGenerate} />
        </>
      ) : null}

      {questions && questions.length > 0 ? (
        <>
          {questions.map((question) => (
            <View key={question.id} style={styles.questionCard}>
              <Text style={styles.questionText}>{question.questionText}</Text>

              {question.questionType === "choice" && question.optionsJson ? (
                <View style={styles.options}>
                  {question.optionsJson.map((option) => {
                    const selected = answers[question.id] === option;
                    return (
                      <Pressable
                        key={option}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        onPress={() =>
                          setAnswers((current) => ({ ...current, [question.id]: option }))
                        }
                        style={[styles.option, selected && styles.optionSelected]}
                      >
                        <Text
                          style={[styles.optionLabel, selected && styles.optionLabelSelected]}
                        >
                          {option}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : (
                <TextField
                  value={answers[question.id] ?? ""}
                  onChangeText={(text) =>
                    setAnswers((current) => ({ ...current, [question.id]: text }))
                  }
                  placeholder="Type your answer"
                  multiline
                  numberOfLines={3}
                  style={styles.answerInput}
                  maxLength={2_000}
                />
              )}
            </View>
          ))}

          <View style={styles.actions}>
            <Button
              label={answersSaved ? "Questions already answered" : "Save answers"}
              disabled={answersSaved}
              onPress={handleSave}
            />
            <Button
              label="Ask follow-up questions"
              variant="secondary"
              onPress={handleFollowUp}
            />
          </View>
        </>
      ) : null}
    </Screen>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    title: {
      ...typography.title,
      color: colors.neutral.textPrimary,
      marginBottom: spacing.xs,
    },
    subtitle: {
      ...typography.body,
      color: colors.neutral.textSecondary,
      marginBottom: spacing.xl,
    },
    errorBlock: {
      marginBottom: spacing.lg,
    },
    muted: {
      ...typography.body,
      color: colors.neutral.textSecondary,
      marginBottom: spacing.lg,
    },
    questionCard: {
      backgroundColor: colors.neutral.surface,
      borderWidth: 1,
      borderColor: colors.neutral.border,
      borderRadius: radius.lg,
      padding: spacing.lg,
      marginBottom: spacing.lg,
    },
    questionText: {
      ...typography.label,
      color: colors.neutral.textPrimary,
      marginBottom: spacing.md,
    },
    options: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
    },
    option: {
      borderWidth: 1,
      borderColor: colors.neutral.border,
      borderRadius: radius.pill,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    optionSelected: {
      backgroundColor: colors.brand[100],
      borderColor: colors.brand[500],
    },
    optionLabel: {
      ...typography.label,
      color: colors.neutral.textSecondary,
    },
    optionLabelSelected: {
      color: colors.brand[800],
    },
    answerInput: {
      minHeight: 80,
      textAlignVertical: "top",
      marginBottom: 0,
    },
    actions: {
      gap: spacing.md,
      marginTop: spacing.sm,
    },
  }),
);

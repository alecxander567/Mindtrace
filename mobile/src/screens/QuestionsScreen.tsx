import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  followUpQuestions,
  generateQuestions,
  listQuestions,
  saveAnswers,
} from "../api/questions.api";
import { BackLink } from "../components/BackLink";
import { Button } from "../components/Button";
import { ErrorNotice } from "../components/ErrorNotice";
import { LoadingState } from "../components/LoadingState";
import { Screen } from "../components/Screen";
import { TextField } from "../components/TextField";
import { useAuth } from "../features/auth/useAuth";
import type { PeopleStackParamList } from "../navigation/types";
import { colors, radius, spacing, typography } from "../theme";
import type { FollowUpQuestion } from "../types/domain";

type Props = NativeStackScreenProps<PeopleStackParamList, "Questions">;

export function QuestionsScreen({ route, navigation }: Props) {
  const { interactionId } = route.params;
  const { withAuth } = useAuth();

  const [questions, setQuestions] = useState<FollowUpQuestion[] | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const applyQuestions = useCallback((next: FollowUpQuestion[]): void => {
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
      applyQuestions(await withAuth((token) => listQuestions(token, interactionId)));
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Could not load questions.",
      );
    }
  }, [applyQuestions, interactionId, withAuth]);

  useEffect(() => {
    void load();
  }, [load]);

  async function run(action: () => Promise<void>): Promise<void> {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await action();
    } catch (runError) {
      setError(runError instanceof Error ? runError.message : "The request failed.");
    } finally {
      setBusy(false);
    }
  }

  function handleGenerate(): void {
    void run(async () => {
      applyQuestions(await withAuth((token) => generateQuestions(token, interactionId)));
    });
  }

  function handleSave(): void {
    const entries = Object.entries(answers)
      .map(([questionId, answerText]) => ({ questionId, answerText: answerText.trim() }))
      .filter((entry) => entry.answerText.length > 0);

    if (entries.length === 0) {
      setMessage("Answer at least one question first.");
      return;
    }

    void run(async () => {
      applyQuestions(await withAuth((token) => saveAnswers(token, interactionId, entries)));
      setMessage("Answers saved.");
    });
  }

  function handleFollowUp(): void {
    void run(async () => {
      applyQuestions(await withAuth((token) => followUpQuestions(token, interactionId)));
      setMessage("Follow-up questions added.");
    });
  }

  if (questions === null && !error) {
    return (
      <Screen>
        <LoadingState message="Loading questions..." />
      </Screen>
    );
  }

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

      {message ? <Text style={styles.message}>{message}</Text> : null}

      {questions && questions.length === 0 ? (
        <>
          <Text style={styles.muted}>No questions yet.</Text>
          <Button label="Generate questions" loading={busy} onPress={handleGenerate} />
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
            <Button label="Save answers" loading={busy} onPress={handleSave} />
            <Button
              label="Ask follow-up questions"
              variant="secondary"
              disabled={busy}
              onPress={handleFollowUp}
            />
          </View>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  message: {
    ...typography.body,
    color: colors.semantic.success,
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
});

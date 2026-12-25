import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  createSelfReflection,
  getSelfReflection,
  updateSelfReflection,
} from "../api/self-reflections.api";
import { BackLink } from "../components/BackLink";
import { Button } from "../components/Button";
import { DateTimeField } from "../components/DateTimeField";
import { ErrorNotice } from "../components/ErrorNotice";
import { LoadingState } from "../components/LoadingState";
import { Screen } from "../components/Screen";
import { TextField } from "../components/TextField";
import { useAuth } from "../features/auth/useAuth";
import { useAlert } from "../features/alerts/useAlert";
import type { SelfReflectionStackParamList } from "../navigation/types";
import { createThemedStyles, radius, spacing, typography } from "../theme";
import type { SelfEnergy, SelfMood } from "../types/domain";
import { ENERGIES, ENERGY_LABELS, MOOD_LABELS, MOODS } from "../types/domain";

type Props = NativeStackScreenProps<SelfReflectionStackParamList, "SelfReflectionForm">;

export function SelfReflectionFormScreen({ route, navigation }: Props) {
  const { reflectionId } = route.params;
  const { withAuth } = useAuth();
  const { runWithFeedback } = useAlert();
  const styles = useStyles();

  const [occurredAt, setOccurredAt] = useState(new Date());
  const [mood, setMood] = useState<SelfMood | null>(null);
  const [energy, setEnergy] = useState<SelfEnergy | null>(null);
  const [context, setContext] = useState("");
  const [whatHappened, setWhatHappened] = useState("");
  const [howIFelt, setHowIFelt] = useState("");
  const [narrative, setNarrative] = useState("");
  const [interpretation, setInterpretation] = useState("");
  const [whatHappenedError, setWhatHappenedError] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(reflectionId));

  useEffect(() => {
    if (!reflectionId) {
      return;
    }

    let cancelled = false;

    void (async () => {
      try {
        const reflection = await withAuth((token) =>
          getSelfReflection(token, reflectionId),
        );
        if (!cancelled) {
          setOccurredAt(new Date(reflection.occurredAt));
          setMood(reflection.mood);
          setEnergy(reflection.energy);
          setContext(reflection.context ?? "");
          setWhatHappened(reflection.whatHappened);
          setHowIFelt(reflection.howIFelt ?? "");
          setNarrative(reflection.detailedNarrative ?? "");
          setInterpretation(reflection.interpretation ?? "");
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load this reflection.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [reflectionId, withAuth]);

  async function handleSubmit(): Promise<void> {
    const whatHappenedText = whatHappened.trim();

    setWhatHappenedError(whatHappenedText ? undefined : "Describe what happened today.");

    if (!whatHappenedText) {
      return;
    }

    const optional = (value: string): string | undefined => {
      const trimmed = value.trim();
      return reflectionId ? trimmed : trimmed || undefined;
    };

    const input = {
      occurredAt: occurredAt.toISOString(),
      mood: mood ?? (reflectionId ? null : undefined),
      energy: energy ?? (reflectionId ? null : undefined),
      context: optional(context),
      whatHappened: whatHappenedText,
      howIFelt: optional(howIFelt),
      detailedNarrative: optional(narrative),
      interpretation: optional(interpretation),
    };

    const result = await runWithFeedback(
      () =>
        withAuth((token) =>
          reflectionId
            ? updateSelfReflection(token, reflectionId, input)
            : createSelfReflection(token, input),
        ),
      {
        loading: reflectionId ? "Saving changes..." : "Saving reflection...",
        success: reflectionId
          ? { title: "Reflection updated", message: "Your changes were saved." }
          : {
              title: "Reflection saved",
              message: "You can now answer clarifying questions or analyze it.",
            },
        errorTitle: "Could not save the reflection",
      },
    );

    if (!result.ok) {
      return;
    }

    if (reflectionId) {
      navigation.goBack();
    } else {
      navigation.replace("SelfReflectionDetail", { reflectionId: result.value.id });
    }
  }

  if (loading) {
    return (
      <Screen>
        <LoadingState message="Loading reflection..." />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <BackLink onPress={() => navigation.goBack()} />
      <Text style={styles.title}>
        {reflectionId ? "Edit reflection" : "New reflection"}
      </Text>
      <Text style={styles.subtitle}>
        Write about your day and how it felt. This one is only about you.
      </Text>

      {error ? <ErrorNotice message={error} /> : null}

      <DateTimeField label="When" value={occurredAt} onChange={setOccurredAt} />

      <Text style={styles.fieldLabel}>Mood (optional)</Text>
      <View style={styles.chips}>
        {MOODS.map((option) => {
          const selected = option === mood;
          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setMood(selected ? null : option)}
              style={[styles.chip, selected && styles.chipSelected]}
            >
              <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>
                {MOOD_LABELS[option]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.fieldLabel}>Energy (optional)</Text>
      <View style={styles.chips}>
        {ENERGIES.map((option) => {
          const selected = option === energy;
          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setEnergy(selected ? null : option)}
              style={[styles.chip, selected && styles.chipSelected]}
            >
              <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>
                {ENERGY_LABELS[option]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <TextField
        label="Context (optional)"
        value={context}
        onChangeText={setContext}
        placeholder="What led up to it, and what else was going on."
        multiline
        numberOfLines={3}
        style={styles.multiline}
        maxLength={10_000}
      />
      <TextField
        label="What happened today?"
        value={whatHappened}
        onChangeText={setWhatHappened}
        error={whatHappenedError}
        placeholder="Describe the experience in your own words."
        multiline
        numberOfLines={5}
        style={styles.multiline}
        maxLength={20_000}
      />
      <TextField
        label="How you felt (optional)"
        value={howIFelt}
        onChangeText={setHowIFelt}
        placeholder="Feelings, mood, and how the day landed for you."
        multiline
        numberOfLines={3}
        style={styles.multiline}
        maxLength={20_000}
      />
      <TextField
        label="Detailed narrative (optional)"
        value={narrative}
        onChangeText={setNarrative}
        placeholder="Sequence of events, what you noticed, what stood out."
        multiline
        numberOfLines={6}
        style={styles.multiline}
        maxLength={50_000}
      />
      <TextField
        label="Your interpretation (optional)"
        value={interpretation}
        onChangeText={setInterpretation}
        placeholder="What you think may have shaped how you felt."
        multiline
        numberOfLines={3}
        style={styles.multiline}
        maxLength={20_000}
      />

      <Button
        label={reflectionId ? "Save changes" : "Save reflection"}
        onPress={() => void handleSubmit()}
      />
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
    fieldLabel: {
      ...typography.label,
      color: colors.neutral.textSecondary,
      marginBottom: spacing.sm,
    },
    chips: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
      marginBottom: spacing.lg,
    },
    chip: {
      borderWidth: 1,
      borderColor: colors.neutral.border,
      backgroundColor: colors.neutral.surface,
      borderRadius: radius.pill,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    chipSelected: {
      backgroundColor: colors.brand[100],
      borderColor: colors.brand[500],
    },
    chipLabel: {
      ...typography.label,
      color: colors.neutral.textSecondary,
    },
    chipLabelSelected: {
      color: colors.brand[800],
    },
    multiline: {
      minHeight: 88,
      textAlignVertical: "top",
    },
  }),
);

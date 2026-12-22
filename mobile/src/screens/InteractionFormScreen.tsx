import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  createInteraction,
  getInteraction,
  updateInteraction,
} from "../api/interactions.api";
import { BackLink } from "../components/BackLink";
import { Button } from "../components/Button";
import { ErrorNotice } from "../components/ErrorNotice";
import { LoadingState } from "../components/LoadingState";
import { Screen } from "../components/Screen";
import { TextField } from "../components/TextField";
import { useAuth } from "../features/auth/useAuth";
import type { PeopleStackParamList } from "../navigation/types";
import { colors, radius, spacing, typography } from "../theme";
import type { InteractionChannel } from "../types/domain";
import { CHANNELS, CHANNEL_LABELS } from "../types/domain";
import { formatDateTimeLocal, parseLocalDateTime } from "../utils/date";

type Props = NativeStackScreenProps<PeopleStackParamList, "InteractionForm">;

export function InteractionFormScreen({ route, navigation }: Props) {
  const { personId, interactionId } = route.params;
  const { withAuth } = useAuth();

  const [occurredAtText, setOccurredAtText] = useState(formatDateTimeLocal(new Date()));
  const [channel, setChannel] = useState<InteractionChannel>("in_person");
  const [context, setContext] = useState("");
  const [observation, setObservation] = useState("");
  const [narrative, setNarrative] = useState("");
  const [reflection, setReflection] = useState("");
  const [interpretation, setInterpretation] = useState("");
  const [dateError, setDateError] = useState<string | undefined>();
  const [observationError, setObservationError] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(interactionId));
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!interactionId) {
      return;
    }

    let cancelled = false;

    void (async () => {
      try {
        const interaction = await withAuth((token) => getInteraction(token, interactionId));
        if (!cancelled) {
          setOccurredAtText(formatDateTimeLocal(new Date(interaction.occurredAt)));
          setChannel(interaction.interactionChannel);
          setContext(interaction.context ?? "");
          setObservation(interaction.initialObservation);
          setNarrative(interaction.detailedNarrative ?? "");
          setReflection(interaction.userReflection ?? "");
          setInterpretation(interaction.userInterpretation ?? "");
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error ? loadError.message : "Could not load this interaction.",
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
  }, [interactionId, withAuth]);

  async function handleSubmit(): Promise<void> {
    const occurredAt = parseLocalDateTime(occurredAtText);
    const observationText = observation.trim();

    setDateError(occurredAt ? undefined : "Use the format YYYY-MM-DD HH:mm.");
    setObservationError(observationText ? undefined : "Describe what happened.");

    if (!occurredAt || !observationText) {
      return;
    }

    setError(null);
    setSubmitting(true);

    const optional = (value: string): string | undefined => {
      const trimmed = value.trim();
      return interactionId ? trimmed : trimmed || undefined;
    };

    try {
      const input = {
        occurredAt: occurredAt.toISOString(),
        interactionChannel: channel,
        context: optional(context),
        initialObservation: observationText,
        detailedNarrative: optional(narrative),
        userReflection: optional(reflection),
        userInterpretation: optional(interpretation),
      };

      if (interactionId) {
        await withAuth((token) => updateInteraction(token, interactionId, input));
        navigation.goBack();
      } else {
        const saved = await withAuth((token) =>
          createInteraction(token, personId, input),
        );
        navigation.replace("InteractionDetail", { interactionId: saved.id });
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Could not save the interaction.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <Screen>
        <LoadingState message="Loading interaction..." />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <BackLink onPress={() => navigation.goBack()} />
      <Text style={styles.title}>{interactionId ? "Edit interaction" : "New interaction"}</Text>
      <Text style={styles.subtitle}>
        Record what you observed first. Interpretations come later.
      </Text>

      {error ? <ErrorNotice message={error} /> : null}

      <TextField
        label="When"
        value={occurredAtText}
        onChangeText={setOccurredAtText}
        error={dateError}
        placeholder="2026-12-22 14:30"
        autoCapitalize="none"
      />

      <Text style={styles.fieldLabel}>Channel</Text>
      <View style={styles.chips}>
        {CHANNELS.map((option) => {
          const selected = option === channel;
          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setChannel(option)}
              style={[styles.chip, selected && styles.chipSelected]}
            >
              <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>
                {CHANNEL_LABELS[option]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <TextField
        label="Context (optional)"
        value={context}
        onChangeText={setContext}
        placeholder="Where, when, and what led up to it."
        multiline
        numberOfLines={3}
        style={styles.multiline}
        maxLength={10_000}
      />
      <TextField
        label="What happened?"
        value={observation}
        onChangeText={setObservation}
        error={observationError}
        placeholder="Describe observable actions or words, not conclusions."
        multiline
        numberOfLines={5}
        style={styles.multiline}
        maxLength={20_000}
      />
      <TextField
        label="Detailed narrative (optional)"
        value={narrative}
        onChangeText={setNarrative}
        placeholder="Sequence of events, what was said, tone you perceived."
        multiline
        numberOfLines={6}
        style={styles.multiline}
        maxLength={50_000}
      />
      <TextField
        label="How you felt (optional)"
        value={reflection}
        onChangeText={setReflection}
        multiline
        numberOfLines={3}
        style={styles.multiline}
        maxLength={20_000}
      />
      <TextField
        label="Your interpretation (optional)"
        value={interpretation}
        onChangeText={setInterpretation}
        placeholder="What you think it might have meant."
        multiline
        numberOfLines={3}
        style={styles.multiline}
        maxLength={20_000}
      />

      <Button
        label={interactionId ? "Save changes" : "Save interaction"}
        loading={submitting}
        onPress={() => void handleSubmit()}
      />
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
});

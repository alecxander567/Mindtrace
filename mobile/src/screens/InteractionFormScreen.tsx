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
import { DateTimeField } from "../components/DateTimeField";
import { ErrorNotice } from "../components/ErrorNotice";
import { LoadingState } from "../components/LoadingState";
import { Screen } from "../components/Screen";
import { TextField } from "../components/TextField";
import { useAuth } from "../features/auth/useAuth";
import { useAlert } from "../features/alerts/useAlert";
import type { PeopleStackParamList } from "../navigation/types";
import { createThemedStyles, radius, spacing, typography } from "../theme";
import type { InteractionChannel } from "../types/domain";
import { CHANNELS, CHANNEL_LABELS } from "../types/domain";

type Props = NativeStackScreenProps<PeopleStackParamList, "InteractionForm">;

export function InteractionFormScreen({ route, navigation }: Props) {
  const { personId, interactionId } = route.params;
  const { withAuth } = useAuth();
  const { runWithFeedback } = useAlert();
  const styles = useStyles();

  const [occurredAt, setOccurredAt] = useState(new Date());
  const [channel, setChannel] = useState<InteractionChannel>("in_person");
  const [context, setContext] = useState("");
  const [observation, setObservation] = useState("");
  const [narrative, setNarrative] = useState("");
  const [reflection, setReflection] = useState("");
  const [interpretation, setInterpretation] = useState("");
  const [observationError, setObservationError] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(interactionId));

  useEffect(() => {
    if (!interactionId) {
      return;
    }

    let cancelled = false;

    void (async () => {
      try {
        const interaction = await withAuth((token) => getInteraction(token, interactionId));
        if (!cancelled) {
          setOccurredAt(new Date(interaction.occurredAt));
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
    const observationText = observation.trim();

    setObservationError(observationText ? undefined : "Describe what happened.");

    if (!observationText) {
      return;
    }

    const optional = (value: string): string | undefined => {
      const trimmed = value.trim();
      return interactionId ? trimmed : trimmed || undefined;
    };

    const input = {
      occurredAt: occurredAt.toISOString(),
      interactionChannel: channel,
      context: optional(context),
      initialObservation: observationText,
      detailedNarrative: optional(narrative),
      userReflection: optional(reflection),
      userInterpretation: optional(interpretation),
    };

    const result = await runWithFeedback(
      () =>
        withAuth((token) =>
          interactionId
            ? updateInteraction(token, interactionId, input)
            : createInteraction(token, personId, input),
        ),
      {
        loading: interactionId ? "Saving changes..." : "Saving interaction...",
        success: interactionId
          ? { title: "Interaction updated", message: "Your changes were saved." }
          : {
              title: "Interaction saved",
              message: "You can now analyze it or answer clarifying questions.",
            },
        errorTitle: "Could not save the interaction",
      },
    );

    if (!result.ok) {
      return;
    }

    if (interactionId) {
      navigation.goBack();
    } else {
      navigation.replace("InteractionDetail", { interactionId: result.value.id });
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

      <DateTimeField label="When" value={occurredAt} onChange={setOccurredAt} />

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

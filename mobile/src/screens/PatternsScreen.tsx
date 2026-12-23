import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { listPatterns } from "../api/patterns.api";
import { BackLink } from "../components/BackLink";
import { ErrorNotice } from "../components/ErrorNotice";
import { LoadingState } from "../components/LoadingState";
import { Screen } from "../components/Screen";
import { useAuth } from "../features/auth/useAuth";
import type { PeopleStackParamList } from "../navigation/types";
import { createThemedStyles, radius, spacing, typography, useTheme } from "../theme";
import type {
  BehaviorPattern,
  BehaviorPolarity,
} from "../types/domain";
import {
  CATEGORY_LABELS,
  CHANNEL_LABELS,
  FREQUENCY_LABELS,
  POLARITY_LABELS,
  TREND_LABELS,
} from "../types/domain";
import { formatShortDate } from "../utils/date";

type Props = NativeStackScreenProps<PeopleStackParamList, "Patterns">;

function dominantPolarity(pattern: BehaviorPattern): BehaviorPolarity {
  const counts = new Map<BehaviorPolarity, number>();
  for (const occurrence of pattern.occurrences) {
    const polarity = occurrence.behaviorObservation.polarity;
    counts.set(polarity, (counts.get(polarity) ?? 0) + 1);
  }

  return (
    [...counts.entries()].sort(
      ([polarityA, countA], [polarityB, countB]) =>
        countB - countA || polarityA.localeCompare(polarityB),
    )[0]?.[0] ?? "neutral"
  );
}

export function PatternsScreen({ route, navigation }: Props) {
  const { personId } = route.params;
  const { withAuth } = useAuth();
  const { colors } = useTheme();
  const styles = useStyles();

  const [patterns, setPatterns] = useState<BehaviorPattern[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (): Promise<void> => {
    setError(null);
    try {
      setPatterns(await withAuth((token) => listPatterns(token, personId)));
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Could not load patterns.",
      );
    }
  }, [personId, withAuth]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (patterns === null && !error) {
    return (
      <Screen>
        <LoadingState message="Summarizing patterns..." />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <BackLink onPress={() => navigation.goBack()} />
      <Text style={styles.title}>Behavior patterns</Text>
      <Text style={styles.disclaimer}>
        These are descriptive summaries of the records you entered. Your journal may not
        include every interaction, so counts are not proof of how often something happens.
        They are not diagnoses or evidence of intent.
      </Text>

      {error ? <ErrorNotice message={error} /> : null}

      {patterns && patterns.length === 0 ? (
        <Text style={styles.muted}>
          No patterns yet. Patterns appear after observations are recorded for this person.
        </Text>
      ) : null}

      {patterns?.map((pattern) => {
        const dominant = dominantPolarity(pattern);
        const counterexamples = pattern.occurrences.filter(
          (occurrence) => occurrence.behaviorObservation.polarity !== dominant,
        );
        const channels = [
          ...new Set(
            pattern.occurrences.map(
              (occurrence) =>
                occurrence.behaviorObservation.interaction?.interactionChannel,
            ),
          ),
        ].filter((channel): channel is keyof typeof CHANNEL_LABELS => Boolean(channel));

        return (
          <View key={pattern.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.category}>{CATEGORY_LABELS[pattern.category]}</Text>
              <View style={styles.frequencyChip}>
                <Text style={styles.frequencyText}>
                  {FREQUENCY_LABELS[pattern.frequencyLabel]}
                </Text>
              </View>
            </View>

            <Text style={styles.counts}>
              {pattern.occurrenceCount} of {pattern.relevantInteractionCount} recorded
              interactions
            </Text>
            <Text style={styles.range}>
              {formatShortDate(pattern.firstObservedAt)} –{" "}
              {formatShortDate(pattern.lastObservedAt)}
            </Text>
            {channels.length > 0 ? (
              <Text style={styles.range}>
                Contexts: {channels.map((channel) => CHANNEL_LABELS[channel]).join(", ")}
              </Text>
            ) : null}

            <Text style={styles.summary}>{pattern.summary}</Text>

            {pattern.changeSummary ? (
              <View style={styles.trendRow}>
                <View style={styles.trendChip}>
                  <Text style={styles.trendChipText}>
                    {TREND_LABELS[pattern.trend ?? "insufficient_data"]}
                  </Text>
                </View>
                <Text style={styles.trendText}>{pattern.changeSummary}</Text>
              </View>
            ) : null}

            {counterexamples.length > 0 ? (
              <View style={styles.counterBlock}>
                <Text style={styles.counterTitle}>Different from the majority</Text>
                {counterexamples.map((occurrence) => (
                  <Text key={occurrence.id} style={styles.counterText}>
                    • {occurrence.behaviorObservation.description} (
                    {POLARITY_LABELS[occurrence.behaviorObservation.polarity]})
                  </Text>
                ))}
              </View>
            ) : null}

            <Text style={styles.evidenceTitle}>Source observations</Text>
            {pattern.occurrences.map((occurrence) => {
              const observation = occurrence.behaviorObservation;
              return (
                <View key={occurrence.id} style={styles.evidenceRow}>
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: colors.polarity[observation.polarity] },
                    ]}
                  />
                  <View style={styles.evidenceText}>
                    <Text style={styles.evidenceMeta}>
                      {observation.interaction
                        ? `${formatShortDate(observation.interaction.occurredAt)} · ${CHANNEL_LABELS[observation.interaction.interactionChannel]}`
                        : "Recorded observation"}
                    </Text>
                    <Text style={styles.evidenceBody}>{observation.description}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        );
      })}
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
  disclaimer: {
    ...typography.caption,
    color: colors.neutral.textSecondary,
    marginBottom: spacing.xl,
  },
  muted: {
    ...typography.body,
    color: colors.neutral.textSecondary,
    marginBottom: spacing.lg,
  },
  card: {
    backgroundColor: colors.neutral.surface,
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  category: {
    ...typography.heading,
    color: colors.neutral.textPrimary,
    flex: 1,
  },
  frequencyChip: {
    backgroundColor: colors.brand[100],
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  frequencyText: {
    ...typography.caption,
    color: colors.brand[800],
  },
  counts: {
    ...typography.label,
    color: colors.neutral.textPrimary,
  },
  range: {
    ...typography.caption,
    color: colors.neutral.textSecondary,
    marginTop: spacing.xs,
  },
  summary: {
    ...typography.body,
    color: colors.neutral.textSecondary,
    marginTop: spacing.sm,
  },
  trendRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  trendChip: {
    backgroundColor: colors.neutral.surfaceMuted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  trendChipText: {
    ...typography.caption,
    color: colors.neutral.textPrimary,
  },
  trendText: {
    ...typography.caption,
    color: colors.neutral.textSecondary,
    flex: 1,
    marginTop: spacing.xs,
  },
  counterBlock: {
    backgroundColor: colors.neutral.surfaceMuted,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  counterTitle: {
    ...typography.caption,
    color: colors.neutral.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: spacing.xs,
  },
  counterText: {
    ...typography.body,
    color: colors.neutral.textPrimary,
    marginBottom: spacing.xs,
  },
  evidenceTitle: {
    ...typography.caption,
    color: colors.neutral.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  evidenceRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
    marginTop: 6,
  },
  evidenceText: {
    flex: 1,
  },
  evidenceMeta: {
    ...typography.caption,
    color: colors.neutral.textSecondary,
  },
  evidenceBody: {
    ...typography.body,
    color: colors.neutral.textPrimary,
  },
  }),
);

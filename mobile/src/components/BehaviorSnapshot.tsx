import { StyleSheet, Text, View } from "react-native";
import { createThemedStyles, radius, spacing, typography, useTheme } from "../theme";
import type { BehaviorPattern } from "../types/domain";
import { CATEGORY_LABELS, POLARITIES, POLARITY_LABELS } from "../types/domain";

interface BehaviorSnapshotProps {
  patterns: BehaviorPattern[];
}

/**
 * Compact, permanent monitoring summary for a person profile. The bar is the
 * mix of recorded observation polarities, not a measure of intent.
 */
export function BehaviorSnapshot({ patterns }: BehaviorSnapshotProps) {
  const { colors } = useTheme();
  const styles = useStyles();

  const observations = patterns.flatMap((pattern) =>
    pattern.occurrences.map((occurrence) => occurrence.behaviorObservation),
  );
  const total = observations.length;

  if (total === 0) {
    return null;
  }

  // Largest share first: the biggest segment sits on the left of the bar and
  // the legend follows the same order.
  const polarityCounts = POLARITIES.map((polarity) => ({
    polarity,
    count: observations.filter((observation) => observation.polarity === polarity).length,
  }))
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.count - a.count || a.polarity.localeCompare(b.polarity));

  const topCategories = [...patterns]
    .sort((a, b) => b.occurrenceCount - a.occurrenceCount)
    .slice(0, 5);
  const maxCount = topCategories[0]?.occurrenceCount ?? 1;

  return (
    <View style={styles.card}>
      <Text style={styles.countLine}>
        {total} observation{total === 1 ? "" : "s"} across {patterns.length} categor
        {patterns.length === 1 ? "y" : "ies"}
      </Text>

      <View style={styles.bar}>
        {polarityCounts.map((entry) => (
          <View
            key={entry.polarity}
            style={[
              styles.barSegment,
              {
                flex: entry.count,
                backgroundColor: colors.polarity[entry.polarity],
              },
            ]}
          />
        ))}
      </View>

      <View style={styles.legend}>
        {polarityCounts.map((entry) => (
          <View key={entry.polarity} style={styles.legendItem}>
            <View
              style={[styles.dot, { backgroundColor: colors.polarity[entry.polarity] }]}
            />
            <Text style={styles.legendText}>
              {POLARITY_LABELS[entry.polarity]}{" "}
              {Math.round((entry.count / total) * 100)}%
            </Text>
          </View>
        ))}
      </View>

      <Text style={styles.subheading}>Categories</Text>
      {topCategories.map((pattern) => (
        <View key={pattern.id} style={styles.categoryRow}>
          <Text style={styles.categoryLabel} numberOfLines={1}>
            {CATEGORY_LABELS[pattern.category]}
          </Text>
          <View style={styles.categoryTrack}>
            <View
              style={[
                styles.categoryFill,
                { width: `${Math.round((pattern.occurrenceCount / maxCount) * 100)}%` },
              ]}
            />
          </View>
          <Text style={styles.categoryCount}>{pattern.occurrenceCount}</Text>
        </View>
      ))}

      <Text style={styles.note}>
        This is the mix of observations you recorded. It is not a measurement of the other
        person's intent, motive, or emotion.
      </Text>
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.neutral.surface,
      borderWidth: 1,
      borderColor: colors.neutral.border,
      borderRadius: radius.lg,
      padding: spacing.lg,
      marginBottom: spacing.lg,
    },
    countLine: {
      ...typography.label,
      color: colors.neutral.textPrimary,
      marginBottom: spacing.md,
    },
    bar: {
      flexDirection: "row",
      height: 12,
      borderRadius: radius.pill,
      overflow: "hidden",
      backgroundColor: colors.neutral.border,
    },
    barSegment: {
      height: "100%",
    },
    legend: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.md,
      marginTop: spacing.sm,
    },
    legendItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.xs,
    },
    dot: {
      width: 10,
      height: 10,
      borderRadius: radius.pill,
    },
    legendText: {
      ...typography.caption,
      color: colors.neutral.textSecondary,
    },
    subheading: {
      ...typography.caption,
      color: colors.neutral.textSecondary,
      textTransform: "uppercase",
      letterSpacing: 0.6,
      marginTop: spacing.lg,
      marginBottom: spacing.sm,
    },
    categoryRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
      marginBottom: spacing.sm,
    },
    categoryLabel: {
      ...typography.body,
      color: colors.neutral.textPrimary,
      width: 110,
    },
    categoryTrack: {
      flex: 1,
      height: 8,
      borderRadius: radius.pill,
      backgroundColor: colors.neutral.border,
      overflow: "hidden",
    },
    categoryFill: {
      height: "100%",
      borderRadius: radius.pill,
      backgroundColor: colors.brand[500],
    },
    categoryCount: {
      ...typography.caption,
      color: colors.neutral.textSecondary,
      width: 24,
      textAlign: "right",
    },
    note: {
      ...typography.caption,
      color: colors.neutral.textMuted,
      marginTop: spacing.md,
    },
  }),
);

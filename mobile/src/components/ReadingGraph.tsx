import { StyleSheet, Text, View } from "react-native";
import { createThemedStyles, radius, spacing, typography, useTheme } from "../theme";
import type { PossibleReading } from "../types/domain";
import { EVIDENCE_LABELS, READING_KIND_LABELS } from "../types/domain";

const STRENGTH_LEVELS = { weak: 1, moderate: 2, strong: 3 } as const;

interface ReadingGraphProps {
  readings: PossibleReading[];
}

/**
 * Visualizes AI hypotheses about the other person's possible emotions,
 * intentions, or motives. Bars encode evidence strength, not probability.
 */
export function ReadingGraph({ readings }: ReadingGraphProps) {
  const { colors } = useTheme();
  const styles = useStyles();

  const kindColors = {
    emotion: colors.brand[500],
    intent: colors.semantic.info,
    motive: colors.semantic.warning,
  } as const;

  return (
    <View>
      {readings.map((reading, index) => {
        const filled = STRENGTH_LEVELS[reading.evidence_strength];
        return (
          <View key={`${reading.reading}-${index}`} style={styles.row}>
            <View style={styles.headerRow}>
              <Text style={styles.kind}>{READING_KIND_LABELS[reading.kind]}</Text>
              <Text style={styles.strength}>
                {EVIDENCE_LABELS[reading.evidence_strength]}
              </Text>
            </View>
            <Text style={styles.reading}>{reading.reading}</Text>
            <View style={styles.track}>
              {[1, 2, 3].map((level) => (
                <View
                  key={level}
                  style={[
                    styles.segment,
                    level <= filled
                      ? { backgroundColor: kindColors[reading.kind] }
                      : styles.segmentEmpty,
                  ]}
                />
              ))}
            </View>

            {(reading.evidence_for ?? []).length > 0 ? (
              <>
                <Text style={styles.evidenceLabel}>Based on</Text>
                {(reading.evidence_for ?? []).map((item, evidenceIndex) => (
                  <Text key={`for-${evidenceIndex}`} style={styles.evidenceFor}>
                    + {item}
                  </Text>
                ))}
              </>
            ) : null}

            {(reading.evidence_against ?? []).length > 0 ? (
              <>
                <Text style={styles.evidenceLabel}>Cuts against</Text>
                {(reading.evidence_against ?? []).map((item, evidenceIndex) => (
                  <Text key={`against-${evidenceIndex}`} style={styles.evidenceAgainst}>
                    − {item}
                  </Text>
                ))}
              </>
            ) : null}
          </View>
        );
      })}
      <Text style={styles.note}>
        These are hypotheses about possible emotions, intentions, or motives. The bars show how
        much evidence was described, not what they actually think or feel.
      </Text>
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    row: {
      backgroundColor: colors.neutral.surface,
      borderWidth: 1,
      borderColor: colors.neutral.border,
      borderRadius: radius.md,
      padding: spacing.lg,
      marginBottom: spacing.md,
    },
    headerRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: spacing.sm,
      marginBottom: spacing.xs,
    },
    kind: {
      ...typography.caption,
      color: colors.neutral.textSecondary,
      textTransform: "uppercase",
      letterSpacing: 0.6,
    },
    strength: {
      ...typography.caption,
      color: colors.neutral.textSecondary,
    },
    reading: {
      ...typography.body,
      color: colors.neutral.textPrimary,
      marginBottom: spacing.sm,
    },
    track: {
      flexDirection: "row",
      gap: spacing.xs,
    },
    segment: {
      flex: 1,
      height: 8,
      borderRadius: radius.pill,
    },
    segmentEmpty: {
      backgroundColor: colors.neutral.border,
    },
    evidenceLabel: {
      ...typography.caption,
      color: colors.neutral.textSecondary,
      textTransform: "uppercase",
      letterSpacing: 0.6,
      marginTop: spacing.md,
      marginBottom: spacing.xs,
    },
    evidenceFor: {
      ...typography.body,
      color: colors.neutral.textPrimary,
      marginBottom: spacing.xs,
    },
    evidenceAgainst: {
      ...typography.body,
      color: colors.neutral.textSecondary,
      marginBottom: spacing.xs,
    },
    note: {
      ...typography.caption,
      color: colors.neutral.textMuted,
    },
  }),
);

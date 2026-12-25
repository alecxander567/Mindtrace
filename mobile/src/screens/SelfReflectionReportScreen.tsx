import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useState } from "react";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  analyzeSelfReflection,
  getSelfReflectionReport,
  reanalyzeSelfReflection,
} from "../api/self-reflection-analysis.api";
import { ApiError } from "../api/client";
import { BackLink } from "../components/BackLink";
import { Button } from "../components/Button";
import { ErrorNotice } from "../components/ErrorNotice";
import { LoadingState } from "../components/LoadingState";
import { ReadingGraph } from "../components/ReadingGraph";
import { Screen } from "../components/Screen";
import { useAuth } from "../features/auth/useAuth";
import { useAlert } from "../features/alerts/useAlert";
import type { SelfReflectionStackParamList } from "../navigation/types";
import { createThemedStyles, radius, spacing, typography, useTheme } from "../theme";
import type { SelfReflectionReport } from "../types/domain";
import {
  ENERGY_LABELS,
  FEELING_VALENCE_LABELS,
  MOOD_LABELS,
} from "../types/domain";
import { formatShortDate } from "../utils/date";

type Props = NativeStackScreenProps<
  SelfReflectionStackParamList,
  "SelfReflectionReport"
>;

export function SelfReflectionReportScreen({ route, navigation }: Props) {
  const { reflectionId } = route.params;
  const { withAuth } = useAuth();
  const { runWithFeedback } = useAlert();
  const { colors } = useTheme();
  const styles = useStyles();

  const [report, setReport] = useState<SelfReflectionReport | null>(null);
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (): Promise<void> => {
    setError(null);
    setMissing(false);
    try {
      setReport(
        await withAuth((token) => getSelfReflectionReport(token, reflectionId)),
      );
    } catch (loadError) {
      if (loadError instanceof ApiError && loadError.status === 404) {
        setReport(null);
        setMissing(true);
        return;
      }
      setError(
        loadError instanceof Error ? loadError.message : "Could not load the report.",
      );
    }
  }, [reflectionId, withAuth]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function runAnalysis(again: boolean): Promise<void> {
    const result = await runWithFeedback(
      () =>
        withAuth((token) =>
          again
            ? reanalyzeSelfReflection(token, reflectionId)
            : analyzeSelfReflection(token, reflectionId),
        ),
      {
        loading: "Generating the reflection...",
        success: {
          title: again ? "Report updated" : "Reflection complete",
          message: "A new report version is ready.",
        },
        errorTitle: "Could not generate the reflection",
      },
    );

    if (result.ok) {
      setReport(result.value.report);
      setMissing(false);
    }
  }

  if (!report && !error && !missing) {
    return (
      <Screen>
        <LoadingState message="Loading reflection..." />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <BackLink onPress={() => navigation.goBack()} />
      <Text style={styles.title}>Self-reflection report</Text>

      {error ? <ErrorNotice message={error} /> : null}

      {missing ? (
        <View style={styles.emptyBlock}>
          <Text style={styles.muted}>
            No reflection has been generated for this entry yet.
          </Text>
          <Button
            label="Analyze reflection"
            onPress={() => void runAnalysis(false)}
          />
        </View>
      ) : null}

      {report ? (
        <>
          <Text style={styles.meta}>
            Version {report.reportVersion} · {formatShortDate(report.generatedAt)} ·{" "}
            {report.modelProvider}/{report.modelName}
          </Text>

          {report.isStale ? (
            <>
              <View style={styles.stale}>
                <View style={styles.staleHeader}>
                  <Ionicons
                    name="warning-outline"
                    size={18}
                    color={colors.semantic.warning}
                  />
                  <Text style={styles.staleTitle}>This report may be outdated</Text>
                </View>
                <Text style={styles.staleText}>
                  The reflection or its answers changed after this report was
                  generated.
                </Text>
              </View>
              <View style={styles.staleButton}>
                <Button
                  label="Reanalyze with the latest details"
                  variant="secondary"
                  onPress={() => void runAnalysis(true)}
                />
              </View>
            </>
          ) : null}

          {report.facts ? (
            <Section title="Facts in your record">
              <View style={styles.factsGrid}>
                <Fact
                  label="Mood"
                  value={
                    report.facts.mood
                      ? MOOD_LABELS[report.facts.mood]
                      : "Not set"
                  }
                />
                <Fact
                  label="Energy"
                  value={
                    report.facts.energy
                      ? ENERGY_LABELS[report.facts.energy]
                      : "Not set"
                  }
                />
                <Fact
                  label="Questions answered"
                  value={`${report.facts.answeredQuestionCount} of ${report.facts.questionCount}`}
                />
                <Fact
                  label="Feelings described"
                  value={report.facts.feelingIncluded ? "Yes" : "Not added"}
                />
                <Fact
                  label="Detailed narrative"
                  value={report.facts.narrativeIncluded ? "Included" : "Not added"}
                />
              </View>
              <Text style={styles.factsNote}>
                These facts come from your records. Everything below them is
                inference, not a diagnosis.
              </Text>
            </Section>
          ) : null}

          <Section title="Your experience, summarized">
            <Text style={styles.body}>{report.content.summary}</Text>
          </Section>

          <Section title="Feelings you described">
            {report.content.reported_feelings.length === 0 ? (
              <Text style={styles.muted}>No specific feelings were listed.</Text>
            ) : (
              report.content.reported_feelings.map((feeling, index) => (
                <View key={`${feeling.description}-${index}`} style={styles.card}>
                  <Text style={styles.body}>{feeling.description}</Text>
                  <Text style={styles.badgeText}>
                    {FEELING_VALENCE_LABELS[feeling.valence]}
                  </Text>
                </View>
              ))
            )}
          </Section>

          <Section title="Why it may have felt this way">
            {report.content.possible_explanations.map((explanation, index) => (
              <View key={`${explanation.explanation}-${index}`} style={styles.card}>
                <Text style={styles.cardTitle}>{explanation.explanation}</Text>
                {explanation.supporting_details.map((detail) => (
                  <Text key={detail} style={styles.bullet}>
                    • Supports: {detail}
                  </Text>
                ))}
                {explanation.limitations.map((limitation) => (
                  <Text key={limitation} style={styles.bullet}>
                    • Limit: {limitation}
                  </Text>
                ))}
              </View>
            ))}
          </Section>

          {report.content.possible_emotions ? (
            <Section title="Possible emotions you may have felt">
              {report.content.possible_emotions.length > 0 ? (
                <ReadingGraph
                  readings={report.content.possible_emotions.map((item) => ({
                    reading: item.emotion,
                    kind: "emotion" as const,
                    evidence_strength: item.evidence_strength,
                    evidence_for: item.evidence_for,
                    evidence_against: item.evidence_against,
                  }))}
                />
              ) : (
                <Text style={styles.muted}>
                  No specific possible emotions were identified for this entry.
                </Text>
              )}
            </Section>
          ) : null}

          <BulletSection
            title="Other explanations"
            items={report.content.alternative_explanations}
          />
          <BulletSection
            title="What's still unknown"
            items={report.content.missing_context}
            emptyText="Nothing specific was flagged as missing."
          />
          <BulletSection
            title="Gentle next steps"
            items={report.content.supportive_next_steps}
          />
          <BulletSection
            title="Limits of this reflection"
            items={report.content.limitations}
          />

          <Text style={styles.disclaimer}>
            This is a reflection aid based on your own account, not professional
            psychological advice. It cannot establish why you felt the way you
            did. If things feel overwhelming, consider reaching out to a trusted
            person or a professional.
          </Text>
        </>
      ) : null}
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const styles = useStyles();

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  const styles = useStyles();

  return (
    <View style={styles.fact}>
      <Text style={styles.factValue}>{value}</Text>
      <Text style={styles.factLabel}>{label}</Text>
    </View>
  );
}

function BulletSection({
  title,
  items,
  emptyText = "None listed.",
}: {
  title: string;
  items: string[];
  emptyText?: string;
}) {
  const styles = useStyles();

  return (
    <Section title={title}>
      {items.length === 0 ? (
        <Text style={styles.muted}>{emptyText}</Text>
      ) : (
        items.map((item, index) => (
          <Text key={`${item}-${index}`} style={styles.bullet}>
            • {item}
          </Text>
        ))
      )}
    </Section>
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
      marginTop: spacing.xs,
      marginBottom: spacing.lg,
    },
    stale: {
      backgroundColor: "rgba(154, 106, 22, 0.10)",
      borderWidth: 1,
      borderColor: colors.semantic.warning,
      borderRadius: radius.md,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    staleHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.xs,
      marginBottom: spacing.xs,
    },
    staleTitle: {
      ...typography.label,
      color: colors.semantic.warning,
    },
    staleText: {
      ...typography.body,
      color: colors.neutral.textPrimary,
    },
    staleButton: {
      marginBottom: spacing.lg,
    },
    section: {
      marginBottom: spacing.xl,
    },
    sectionTitle: {
      ...typography.heading,
      color: colors.neutral.textPrimary,
      marginBottom: spacing.sm,
    },
    factsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
    },
    fact: {
      flexGrow: 1,
      minWidth: 130,
      backgroundColor: colors.neutral.surfaceMuted,
      borderRadius: radius.md,
      padding: spacing.md,
    },
    factValue: {
      ...typography.heading,
      color: colors.neutral.textPrimary,
    },
    factLabel: {
      ...typography.caption,
      color: colors.neutral.textSecondary,
      marginTop: spacing.xs,
    },
    factsNote: {
      ...typography.caption,
      color: colors.neutral.textMuted,
      marginTop: spacing.sm,
    },
    body: {
      ...typography.body,
      color: colors.neutral.textPrimary,
    },
    card: {
      backgroundColor: colors.neutral.surface,
      borderWidth: 1,
      borderColor: colors.neutral.border,
      borderRadius: radius.md,
      padding: spacing.lg,
      marginBottom: spacing.md,
    },
    cardTitle: {
      ...typography.label,
      color: colors.neutral.textPrimary,
      marginBottom: spacing.xs,
    },
    badgeText: {
      ...typography.caption,
      color: colors.neutral.textSecondary,
      marginTop: spacing.xs,
      textTransform: "uppercase",
      letterSpacing: 0.6,
    },
    bullet: {
      ...typography.body,
      color: colors.neutral.textSecondary,
      marginBottom: spacing.xs,
    },
    muted: {
      ...typography.body,
      color: colors.neutral.textSecondary,
      marginBottom: spacing.md,
    },
    emptyBlock: {
      gap: spacing.lg,
    },
    disclaimer: {
      ...typography.caption,
      color: colors.neutral.textMuted,
      marginBottom: spacing.lg,
    },
  }),
);

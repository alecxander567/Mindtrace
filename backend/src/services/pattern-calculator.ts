import { PatternFrequencyLabel } from "../types/domain.js";

export interface PatternSourceObservation {
  id: string;
  category: string;
  description: string;
  polarity: string;
  sourceType: string;
  occurredAt: Date;
  interactionId: string;
  interactionChannel: string;
}

export interface CalculatedPattern {
  category: string;
  summary: string;
  frequencyLabel: PatternFrequencyLabel;
  occurrenceCount: number;
  relevantInteractionCount: number;
  firstObservedAt: Date;
  lastObservedAt: Date;
  observationIds: string[];
}

/**
 * Descriptive frequency labels. Thresholds are deliberately simple and are
 * always shown next to raw counts, never as a percentage of all interactions.
 *
 * - isolated: one recorded occurrence.
 * - recurring_across_contexts: at least three occurrences in two or more
 *   interaction channels.
 * - frequent: four or more occurrences.
 * - occasional: two or three occurrences.
 */
export function calculateFrequencyLabel(
  occurrenceCount: number,
  distinctContextCount: number,
): PatternFrequencyLabel {
  if (occurrenceCount <= 1) {
    return PatternFrequencyLabel.Isolated;
  }
  if (occurrenceCount >= 3 && distinctContextCount >= 2) {
    return PatternFrequencyLabel.RecurringAcrossContexts;
  }
  if (occurrenceCount >= 4) {
    return PatternFrequencyLabel.Frequent;
  }
  return PatternFrequencyLabel.Occasional;
}

function dominantPolarity(observations: PatternSourceObservation[]): string {
  const counts = new Map<string, number>();
  for (const observation of observations) {
    counts.set(observation.polarity, (counts.get(observation.polarity) ?? 0) + 1);
  }

  return [...counts.entries()].sort(
    ([polarityA, countA], [polarityB, countB]) =>
      countB - countA || polarityA.localeCompare(polarityB),
  )[0]?.[0] ?? "neutral";
}

/**
 * Groups source observations by category. Deterministic: the same records
 * always produce the same counts, labels, and date range. The AI never
 * supplies these numbers.
 */
export function calculatePatterns(
  observations: PatternSourceObservation[],
  relevantInteractionCount: number,
): CalculatedPattern[] {
  const groups = new Map<string, PatternSourceObservation[]>();
  for (const observation of observations) {
    const group = groups.get(observation.category) ?? [];
    group.push(observation);
    groups.set(observation.category, group);
  }

  return [...groups.entries()]
    .map(([category, group]) => {
      const sorted = [...group].sort(
        (a, b) => a.occurredAt.getTime() - b.occurredAt.getTime(),
      );
      const channelCount = new Set(sorted.map((item) => item.interactionChannel)).size;
      const dominant = dominantPolarity(sorted);
      const counterexampleCount = sorted.filter(
        (item) => item.polarity !== dominant,
      ).length;

      const summaryParts = [
        `Observed in ${sorted.length} of ${relevantInteractionCount} recorded interactions.`,
      ];
      if (channelCount > 1) {
        summaryParts.push(`Seen in ${channelCount} kinds of context.`);
      }
      if (counterexampleCount > 0) {
        summaryParts.push(
          `${counterexampleCount} observation${counterexampleCount === 1 ? "" : "s"} in this category described something different.`,
        );
      }

      return {
        category,
        summary: summaryParts.join(" "),
        frequencyLabel: calculateFrequencyLabel(sorted.length, channelCount),
        occurrenceCount: sorted.length,
        relevantInteractionCount,
        firstObservedAt: sorted[0]?.occurredAt ?? new Date(0),
        lastObservedAt: sorted[sorted.length - 1]?.occurredAt ?? new Date(0),
        observationIds: sorted.map((item) => item.id),
      } satisfies CalculatedPattern;
    })
    .sort((a, b) => a.category.localeCompare(b.category));
}

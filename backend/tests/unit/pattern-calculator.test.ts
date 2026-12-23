import { describe, expect, it } from "vitest";
import {
  calculateFrequencyLabel,
  calculatePatterns,
  calculateTrend,
  describeTrend,
} from "../../src/services/pattern-calculator.js";
import type { PatternSourceObservation } from "../../src/services/pattern-calculator.js";

function observation(
  overrides: Partial<PatternSourceObservation> = {},
): PatternSourceObservation {
  return {
    id: "obs-1",
    category: "criticism",
    description: "A critical remark.",
    polarity: "concerning",
    sourceType: "user_entered",
    occurredAt: new Date("2026-01-01T10:00:00.000Z"),
    interactionId: "int-1",
    interactionChannel: "chat",
    ...overrides,
  };
}

describe("calculateFrequencyLabel", () => {
  it.each([
    [0, 0, "isolated"],
    [1, 1, "isolated"],
    [2, 1, "occasional"],
    [3, 1, "occasional"],
    [4, 1, "frequent"],
    [3, 2, "recurring_across_contexts"],
    [6, 3, "recurring_across_contexts"],
  ])("labels %i occurrences across %i contexts as %s", (count, contexts, expected) => {
    expect(calculateFrequencyLabel(count, contexts)).toBe(expected);
  });
});

describe("calculatePatterns", () => {
  it("returns nothing when there are no observations", () => {
    expect(calculatePatterns([], 4)).toEqual([]);
  });

  it("groups by category and preserves the denominator and date range", () => {
    const patterns = calculatePatterns(
      [
        observation({ id: "b", occurredAt: new Date("2026-02-01T10:00:00.000Z") }),
        observation({ id: "a", occurredAt: new Date("2026-01-01T10:00:00.000Z") }),
        observation({
          id: "c",
          category: "support",
          polarity: "positive",
          occurredAt: new Date("2026-03-01T10:00:00.000Z"),
        }),
      ],
      7,
    );

    expect(patterns).toHaveLength(2);
    const criticism = patterns.find((pattern) => pattern.category === "criticism")!;
    expect(criticism.occurrenceCount).toBe(2);
    expect(criticism.relevantInteractionCount).toBe(7);
    expect(criticism.firstObservedAt.toISOString()).toBe("2026-01-01T10:00:00.000Z");
    expect(criticism.lastObservedAt.toISOString()).toBe("2026-02-01T10:00:00.000Z");
    expect(criticism.observationIds).toEqual(["a", "b"]);
    expect(criticism.summary).toContain("2 of 7");
  });

  it("counts observations with a different polarity as counterexamples", () => {
    const patterns = calculatePatterns(
      [
        observation({ id: "1", polarity: "concerning" }),
        observation({ id: "2", polarity: "concerning" }),
        observation({ id: "3", polarity: "positive" }),
      ],
      3,
    );

    expect(patterns[0]!.summary).toContain("1 observation in this category described something different");
  });
});

describe("calculateTrend", () => {
  const day = 24 * 60 * 60 * 1000;
  const start = new Date("2026-01-01T00:00:00.000Z").getTime();
  const at = (days: number): Date => new Date(start + days * day);

  it("needs at least three occurrences", () => {
    expect(calculateTrend([])).toBe("insufficient_data");
    expect(calculateTrend([at(0), at(1)])).toBe("insufficient_data");
  });

  it("detects closer recent spacing as increasing", () => {
    expect(calculateTrend([at(0), at(20), at(21)])).toBe("increasing");
  });

  it("detects wider recent spacing as decreasing", () => {
    expect(calculateTrend([at(0), at(1), at(20)])).toBe("decreasing");
  });

  it("keeps even spacing unchanged", () => {
    expect(calculateTrend([at(0), at(10), at(20)])).toBe("unchanged");
  });

  it("describes every trend in plain language", () => {
    expect(describeTrend("increasing")).toContain("more often");
    expect(describeTrend("decreasing")).toContain("less often");
    expect(describeTrend("unchanged")).toContain("similar rate");
    expect(describeTrend("insufficient_data")).toContain("Not enough");
  });
});

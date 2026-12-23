import { describe, expect, it } from "vitest";
import { analysisReportSchema } from "../../src/ai/schemas/analysis-output.js";

const validReport = {
  summary: "A neutral summary of what the user reported in this interaction.",
  observations: [
    {
      description: "The person changed the subject after the user spoke.",
      category: "dismissiveness",
      polarity: "neutral",
    },
  ],
  possible_interpretations: [
    {
      explanation: "They may have been distracted or uncomfortable with the topic.",
      supporting_details: ["The subject changed."],
      limitations: ["Their reason is unknown."],
    },
  ],
  alternative_explanations: ["They may have misunderstood the topic."],
  missing_context: ["Whether this happens in other conversations."],
  possible_readings: [
    {
      reading: "They may have felt uncomfortable with the topic.",
      kind: "emotion",
      evidence_strength: "moderate",
      evidence_for: ["They changed the subject right after the user spoke."],
      evidence_against: ["They stayed in the conversation."],
    },
  ],
  suggested_next_steps: ["Consider asking a neutral question about the change."],
  limitations: ["This is based only on the user's account."],
};

describe("analysisReportSchema", () => {
  it("accepts a well-formed report", () => {
    const parsed = analysisReportSchema.safeParse(validReport);
    expect(parsed.success).toBe(true);
  });

  it("rejects unknown behavior categories", () => {
    const parsed = analysisReportSchema.safeParse({
      ...validReport,
      observations: [
        { description: "Something happened.", category: "made_up", polarity: "neutral" },
      ],
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects an invalid possible-reading kind or strength", () => {
    expect(
      analysisReportSchema.safeParse({
        ...validReport,
        possible_readings: [
          {
            reading: "They may have been upset.",
            kind: "feeling",
            evidence_strength: "high",
            evidence_for: ["They sighed."],
            evidence_against: [],
          },
        ],
      }).success,
    ).toBe(false);
  });

  it("requires each possible reading to cite evidence", () => {
    expect(
      analysisReportSchema.safeParse({
        ...validReport,
        possible_readings: [
          {
            reading: "They may have been upset.",
            kind: "emotion",
            evidence_strength: "moderate",
            evidence_for: [],
            evidence_against: [],
          },
        ],
      }).success,
    ).toBe(false);
  });

  it("rejects a report without limitations or alternative explanations", () => {
    expect(analysisReportSchema.safeParse({ ...validReport, limitations: [] }).success).toBe(
      false,
    );
    expect(
      analysisReportSchema.safeParse({ ...validReport, alternative_explanations: [] }).success,
    ).toBe(false);
  });

  it("rejects diagnostic and over-certain language anywhere in the report", () => {
    expect(
      analysisReportSchema.safeParse({
        ...validReport,
        summary: "This proves they are a narcissist.",
      }).success,
    ).toBe(false);

    expect(
      analysisReportSchema.safeParse({
        ...validReport,
        alternative_explanations: ["They definitely have a personality disorder."],
      }).success,
    ).toBe(false);
  });
});

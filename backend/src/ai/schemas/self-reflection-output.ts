import { z } from "zod";
import { findDisallowedLanguage } from "./analysis-output.js";

const shortText = z.string().trim().min(3).max(500);
const explanationText = z.string().trim().min(5).max(1_500);

export const feelingValenceSchema = z.enum(["positive", "neutral", "negative", "mixed"]);

export const reportedFeelingSchema = z.object({
  // Feelings are often single words ("sad", "flat"), so allow short labels.
  description: z.string().trim().min(1).max(500),
  valence: feelingValenceSchema,
});

/**
 * A hypothesis about an emotion the user may have felt, mirroring the
 * interaction report's possible readings: always a possibility with an
 * evidence strength and cited evidence, never a measurement of the user's
 * mind or a diagnosis.
 */
export const possibleEmotionSchema = z.object({
  emotion: z.string().trim().min(1).max(300),
  evidence_strength: z.enum(["weak", "moderate", "strong"]),
  evidence_for: z.array(shortText).min(1).max(4),
  evidence_against: z.array(shortText).max(4),
});

/**
 * Self-reflection report written by the AI. The subject is the user's own
 * reported experience and feelings - never a diagnosis or label of the user.
 * Deterministic facts (mood, counts, dates) are computed by the service and
 * returned alongside this content, not inside it.
 */
export const selfReflectionReportContentSchema = z.object({
  summary: z.string().trim().min(10).max(3_000),
  reported_feelings: z.array(reportedFeelingSchema).max(12),
  possible_explanations: z
    .array(
      z.object({
        explanation: explanationText,
        supporting_details: z.array(shortText).max(10),
        limitations: z.array(shortText).max(10),
      }),
    )
    .min(1)
    .max(5),
  possible_emotions: z.array(possibleEmotionSchema).max(6),
  alternative_explanations: z.array(explanationText).min(1).max(8),
  missing_context: z.array(shortText).max(10),
  supportive_next_steps: z.array(shortText).max(8),
  limitations: z.array(shortText).min(1).max(8),
});

export type SelfReflectionReportContent = z.infer<
  typeof selfReflectionReportContentSchema
>;
export type ReportedFeeling = z.infer<typeof reportedFeelingSchema>;
export type PossibleEmotion = z.infer<typeof possibleEmotionSchema>;

export const selfReflectionReportSchema = selfReflectionReportContentSchema.superRefine(
  (value, ctx) => {
    const reason = findDisallowedLanguage(value);
    if (reason) {
      ctx.addIssue({
        code: "custom",
        path: ["summary"],
        message: `The self-reflection contains a ${reason}, which is not allowed.`,
      });
    }
  },
);

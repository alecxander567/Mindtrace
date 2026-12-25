import { z } from "zod";
import {
  BEHAVIOR_CATEGORIES,
  BEHAVIOR_POLARITIES,
} from "../../types/domain.js";

const behaviorCategorySchema = z.enum(BEHAVIOR_CATEGORIES);
const behaviorPolaritySchema = z.enum(BEHAVIOR_POLARITIES);

const shortText = z.string().trim().min(3).max(500);
const explanationText = z.string().trim().min(5).max(1_500);

export const analysisObservationSchema = z.object({
  description: z.string().trim().min(5).max(500),
  category: behaviorCategorySchema,
  polarity: behaviorPolaritySchema,
});

export const possibleReadingSchema = z.object({
  reading: z.string().trim().min(5).max(300),
  kind: z.enum(["emotion", "intent", "motive"]),
  evidence_strength: z.enum(["weak", "moderate", "strong"]),
  evidence_for: z.array(shortText).min(1).max(4),
  evidence_against: z.array(shortText).max(4),
});

export const analysisReportContentSchema = z.object({
  summary: z.string().trim().min(10).max(3_000),
  observations: z.array(analysisObservationSchema).max(15),
  possible_interpretations: z
    .array(
      z.object({
        explanation: explanationText,
        supporting_details: z.array(shortText).max(10),
        limitations: z.array(shortText).max(10),
      }),
    )
    .min(1)
    .max(5),
  alternative_explanations: z.array(explanationText).min(1).max(8),
  missing_context: z.array(shortText).max(10),
  possible_readings: z.array(possibleReadingSchema).min(1).max(6),
  suggested_next_steps: z.array(shortText).max(8),
  limitations: z.array(shortText).min(1).max(8),
});

export type AnalysisReportContent = z.infer<typeof analysisReportContentSchema>;
export type AnalysisObservation = z.infer<typeof analysisObservationSchema>;
export type PossibleReading = z.infer<typeof possibleReadingSchema>;

/**
 * Language the analysis must never contain: mental-health/personality labels
 * and claims of proof about hidden intent. Checked across every string so a
 * model cannot smuggle a diagnosis into a nested field.
 */
const DISALLOWED_PATTERNS: { pattern: RegExp; reason: string }[] = [
  { pattern: /\bnarcissis[mt]\w*/i, reason: "personality label" },
  { pattern: /\bpsychopath\w*/i, reason: "personality label" },
  { pattern: /\bsociopath\w*/i, reason: "personality label" },
  { pattern: /\bpersonality disorder\b/i, reason: "diagnosis" },
  { pattern: /\bbipolar\b/i, reason: "diagnosis" },
  { pattern: /\bautis(?:m|tic)\b/i, reason: "diagnosis" },
  { pattern: /\badhd\b/i, reason: "diagnosis" },
  { pattern: /\bptsd\b/i, reason: "diagnosis" },
  { pattern: /\bschizophren\w*/i, reason: "diagnosis" },
  { pattern: /\bdefinitely\b/i, reason: "unsupported certainty" },
  { pattern: /\bproves?\b/i, reason: "unsupported certainty" },
  { pattern: /\bundeniably\b/i, reason: "unsupported certainty" },
];

function collectStrings(value: unknown): string[] {
  if (typeof value === "string") {
    return [value];
  }
  if (Array.isArray(value)) {
    return value.flatMap(collectStrings);
  }
  if (typeof value === "object" && value !== null) {
    return Object.values(value).flatMap(collectStrings);
  }
  return [];
}

/**
 * Returns the reason of the first disallowed pattern found in any nested
 * string, or null when the text is clean. Shared with the self-reflection
 * report schema so both AI outputs get the same language safety check.
 */
export function findDisallowedLanguage(value: unknown): string | null {
  for (const text of collectStrings(value)) {
    for (const { pattern, reason } of DISALLOWED_PATTERNS) {
      if (pattern.test(text)) {
        return reason;
      }
    }
  }
  return null;
}

export const analysisReportSchema = analysisReportContentSchema.superRefine(
  (value, ctx) => {
    const reason = findDisallowedLanguage(value);
    if (reason) {
      ctx.addIssue({
        code: "custom",
        path: ["summary"],
        message: `The analysis contains a ${reason}, which is not allowed.`,
      });
    }
  },
);

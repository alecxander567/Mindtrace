import { z } from "zod";

export const publicUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const authTokensSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  refreshExpiresAt: z.string(),
});

export const authResultSchema = z.object({
  user: publicUserSchema,
  tokens: authTokensSchema,
});

export const personSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  relationshipType: z.string().nullable(),
  privateNotes: z.string().nullable(),
  monitoringStatus: z.enum(["active", "archived"]),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const questionAnswerSchema = z.object({
  id: z.string(),
  questionId: z.string(),
  answerText: z.string(),
  answeredAt: z.string(),
});

export const followUpQuestionSchema = z.object({
  id: z.string(),
  interactionId: z.string(),
  questionText: z.string(),
  questionType: z.enum(["choice", "free_text"]),
  optionsJson: z.array(z.string()).nullable(),
  displayOrder: z.number(),
  createdAt: z.string(),
  answer: questionAnswerSchema.nullable(),
});

export const behaviorCategorySchema = z.enum([
  "support",
  "criticism",
  "dismissiveness",
  "respect",
  "boundary_pressure",
  "honesty",
  "avoidance",
  "responsiveness",
  "other",
]);

export const behaviorPolaritySchema = z.enum(["positive", "neutral", "concerning"]);

export const observationSourceSchema = z.enum([
  "user_entered",
  "ai_extracted",
  "user_confirmed",
]);

export const observationInteractionSchema = z.object({
  id: z.string(),
  occurredAt: z.string(),
  interactionChannel: z.enum(["in_person", "chat", "call", "group", "other"]),
});

export const behaviorObservationSchema = z.object({
  id: z.string(),
  interactionId: z.string(),
  category: behaviorCategorySchema,
  description: z.string(),
  polarity: behaviorPolaritySchema,
  sourceType: observationSourceSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
  interaction: observationInteractionSchema.optional(),
});

export const interactionSchema = z.object({
  id: z.string(),
  personProfileId: z.string(),
  occurredAt: z.string(),
  interactionChannel: z.enum(["in_person", "chat", "call", "group", "other"]),
  context: z.string().nullable(),
  initialObservation: z.string(),
  detailedNarrative: z.string().nullable(),
  userReflection: z.string().nullable(),
  userInterpretation: z.string().nullable(),
  status: z.enum(["draft", "pending", "analyzed"]),
  createdAt: z.string(),
  updatedAt: z.string(),
  questions: z.array(followUpQuestionSchema).optional(),
  observations: z.array(behaviorObservationSchema).optional(),
});

export const analysisReportContentSchema = z.object({
  summary: z.string(),
  observations: z.array(
    z.object({
      description: z.string(),
      category: behaviorCategorySchema,
      polarity: behaviorPolaritySchema,
    }),
  ),
  possible_interpretations: z.array(
    z.object({
      explanation: z.string(),
      supporting_details: z.array(z.string()),
      limitations: z.array(z.string()),
    }),
  ),
  alternative_explanations: z.array(z.string()),
  missing_context: z.array(z.string()),
  possible_readings: z
    .array(
      z.object({
        reading: z.string(),
        kind: z.enum(["emotion", "intent", "motive"]),
        evidence_strength: z.enum(["weak", "moderate", "strong"]),
        evidence_for: z.array(z.string()).optional(),
        evidence_against: z.array(z.string()).optional(),
      }),
    )
    .optional(),
  suggested_next_steps: z.array(z.string()),
  limitations: z.array(z.string()),
});

export const analysisReportSchema = z.object({
  id: z.string(),
  interactionId: z.string(),
  reportVersion: z.number(),
  modelProvider: z.string(),
  modelName: z.string(),
  promptVersion: z.string(),
  generatedAt: z.string(),
  isCurrent: z.boolean(),
  isStale: z.boolean(),
  content: analysisReportContentSchema,
  facts: z
    .object({
      channel: z.enum(["in_person", "chat", "call", "group", "other"]),
      occurredAt: z.string(),
      questionCount: z.number(),
      answeredQuestionCount: z.number(),
      observationCount: z.number(),
      reviewedObservationCount: z.number(),
      narrativeIncluded: z.boolean(),
    })
    .optional(),
  evidence: z
    .array(
      z.object({
        id: z.string(),
        description: z.string(),
        category: behaviorCategorySchema,
        polarity: behaviorPolaritySchema,
        sourceType: observationSourceSchema,
      }),
    )
    .optional(),
});

export const analyzeInteractionResultSchema = z.object({
  report: analysisReportSchema,
  needsMoreContext: z.boolean(),
});

export const behaviorPatternSchema = z.object({
  id: z.string(),
  category: behaviorCategorySchema,
  summary: z.string(),
  frequencyLabel: z.enum([
    "isolated",
    "occasional",
    "frequent",
    "recurring_across_contexts",
  ]),
  occurrenceCount: z.number(),
  relevantInteractionCount: z.number(),
  firstObservedAt: z.string(),
  lastObservedAt: z.string(),
  updatedAt: z.string(),
  trend: z
    .enum(["increasing", "decreasing", "unchanged", "insufficient_data"])
    .optional(),
  changeSummary: z.string().optional(),
  occurrences: z.array(
    z.object({
      id: z.string(),
      behaviorObservation: behaviorObservationSchema,
    }),
  ),
});

export const interactionPageMetaSchema = z.object({
  nextCursor: z.string().nullable(),
  hasMore: z.boolean(),
});

export const timelineReportMetaSchema = z.object({
  id: z.string(),
  reportVersion: z.number(),
  generatedAt: z.string(),
});

export const timelineEntrySchema = interactionSchema.extend({
  observations: z.array(behaviorObservationSchema),
  reports: z.array(timelineReportMetaSchema),
});

export const selfMoodSchema = z.enum(["very_low", "low", "neutral", "good", "great"]);

export const selfEnergySchema = z.enum(["very_low", "low", "neutral", "high", "very_high"]);

export const selfReflectionQuestionSchema = z.object({
  id: z.string(),
  selfReflectionId: z.string(),
  questionText: z.string(),
  questionType: z.enum(["choice", "free_text"]),
  optionsJson: z.array(z.string()).nullable(),
  displayOrder: z.number(),
  createdAt: z.string(),
  answer: questionAnswerSchema.nullable(),
});

export const selfReflectionSchema = z.object({
  id: z.string(),
  occurredAt: z.string(),
  mood: selfMoodSchema.nullable(),
  energy: selfEnergySchema.nullable(),
  context: z.string().nullable(),
  whatHappened: z.string(),
  howIFelt: z.string().nullable(),
  detailedNarrative: z.string().nullable(),
  interpretation: z.string().nullable(),
  status: z.enum(["draft", "pending", "analyzed"]),
  createdAt: z.string(),
  updatedAt: z.string(),
  questions: z.array(selfReflectionQuestionSchema).optional(),
});

export const selfReflectionReportContentSchema = z.object({
  summary: z.string(),
  reported_feelings: z.array(
    z.object({
      description: z.string(),
      valence: z.enum(["positive", "neutral", "negative", "mixed"]),
    }),
  ),
  possible_explanations: z.array(
    z.object({
      explanation: z.string(),
      supporting_details: z.array(z.string()),
      limitations: z.array(z.string()),
    }),
  ),
  possible_emotions: z
    .array(
      z.object({
        emotion: z.string(),
        evidence_strength: z.enum(["weak", "moderate", "strong"]),
        evidence_for: z.array(z.string()).optional(),
        evidence_against: z.array(z.string()).optional(),
      }),
    )
    .optional(),
  alternative_explanations: z.array(z.string()),
  missing_context: z.array(z.string()),
  supportive_next_steps: z.array(z.string()),
  limitations: z.array(z.string()),
});

export const selfReflectionReportSchema = z.object({
  id: z.string(),
  selfReflectionId: z.string(),
  reportVersion: z.number(),
  modelProvider: z.string(),
  modelName: z.string(),
  promptVersion: z.string(),
  generatedAt: z.string(),
  isCurrent: z.boolean(),
  isStale: z.boolean(),
  content: selfReflectionReportContentSchema,
  facts: z
    .object({
      occurredAt: z.string(),
      mood: selfMoodSchema.nullable(),
      energy: selfEnergySchema.nullable(),
      questionCount: z.number(),
      answeredQuestionCount: z.number(),
      narrativeIncluded: z.boolean(),
      feelingIncluded: z.boolean(),
    })
    .optional(),
});

export const analyzeSelfReflectionResultSchema = z.object({
  report: selfReflectionReportSchema,
  needsMoreContext: z.boolean(),
});

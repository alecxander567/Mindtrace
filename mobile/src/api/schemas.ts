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
});

export const interactionPageMetaSchema = z.object({
  nextCursor: z.string().nullable(),
  hasMore: z.boolean(),
});

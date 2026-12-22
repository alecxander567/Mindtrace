import { z } from "zod";

const interactionChannelSchema = z.enum(["in_person", "chat", "call", "group", "other"]);
const interactionStatusSchema = z.enum(["draft", "pending", "analyzed"]);

export const createInteractionSchema = z.object({
  occurredAt: z.coerce.date(),
  interactionChannel: interactionChannelSchema,
  context: z.string().max(10_000).optional(),
  initialObservation: z.string().trim().min(1).max(20_000),
  detailedNarrative: z.string().max(50_000).optional(),
  userReflection: z.string().max(20_000).optional(),
  userInterpretation: z.string().max(20_000).optional(),
});

export const updateInteractionSchema = createInteractionSchema
  .partial()
  .extend({ status: interactionStatusSchema.optional() })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required.",
  });

export type CreateInteractionInput = z.infer<typeof createInteractionSchema>;
export type UpdateInteractionInput = z.infer<typeof updateInteractionSchema>;

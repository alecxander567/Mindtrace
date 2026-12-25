import { z } from "zod";
import { SELF_ENERGIES, SELF_MOODS } from "../types/domain.js";

const selfReflectionStatusSchema = z.enum(["draft", "pending", "analyzed"]);

export const createSelfReflectionSchema = z.object({
  occurredAt: z.coerce.date(),
  mood: z.enum(SELF_MOODS).nullable().optional(),
  energy: z.enum(SELF_ENERGIES).nullable().optional(),
  context: z.string().max(10_000).optional(),
  whatHappened: z.string().trim().min(1).max(20_000),
  howIFelt: z.string().max(20_000).optional(),
  detailedNarrative: z.string().max(50_000).optional(),
  interpretation: z.string().max(20_000).optional(),
});

export const updateSelfReflectionSchema = createSelfReflectionSchema
  .partial()
  .extend({ status: selfReflectionStatusSchema.optional() })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required.",
  });

export type CreateSelfReflectionInput = z.infer<typeof createSelfReflectionSchema>;
export type UpdateSelfReflectionInput = z.infer<typeof updateSelfReflectionSchema>;

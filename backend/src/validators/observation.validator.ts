import { z } from "zod";
import {
  BEHAVIOR_CATEGORIES,
  BEHAVIOR_POLARITIES,
} from "../types/domain.js";
import { paginationQuerySchema } from "./common.js";

const categorySchema = z.enum(BEHAVIOR_CATEGORIES);
const polaritySchema = z.enum(BEHAVIOR_POLARITIES);
const descriptionSchema = z.string().trim().min(5).max(1_000);

export const createObservationSchema = z.object({
  interactionId: z.string().uuid(),
  category: categorySchema,
  description: descriptionSchema,
  polarity: polaritySchema,
});

export const updateObservationSchema = z
  .object({
    description: descriptionSchema.optional(),
    category: categorySchema.optional(),
    polarity: polaritySchema.optional(),
    /** Explicitly accept an AI extraction without changing its content. */
    confirm: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required.",
  });

export const listObservationsQuerySchema = paginationQuerySchema.extend({
  category: categorySchema.optional(),
});

export const observationIdParamsSchema = z.object({
  observationId: z.string().uuid(),
});

export type CreateObservationInput = z.infer<typeof createObservationSchema>;
export type UpdateObservationInput = z.infer<typeof updateObservationSchema>;
export type ListObservationsQuery = z.infer<typeof listObservationsQuerySchema>;

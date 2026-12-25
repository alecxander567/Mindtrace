import { z } from "zod";

export const idSchema = z.string().uuid();

export const personIdParamsSchema = z.object({ personId: idSchema });

export const interactionIdParamsSchema = z.object({ interactionId: idSchema });

export const selfReflectionIdParamsSchema = z.object({ reflectionId: idSchema });

export const paginationQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: idSchema.optional(),
});

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

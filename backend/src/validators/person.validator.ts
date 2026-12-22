import { z } from "zod";

export const createPersonSchema = z.object({
  displayName: z.string().trim().min(1).max(120),
  relationshipType: z.string().trim().max(40).optional(),
  privateNotes: z.string().max(10_000).optional(),
});

export const updatePersonSchema = createPersonSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required.",
  });

export const listPeopleQuerySchema = z.object({
  status: z.enum(["active", "archived"]).optional(),
});

export type CreatePersonInput = z.infer<typeof createPersonSchema>;
export type UpdatePersonInput = z.infer<typeof updatePersonSchema>;

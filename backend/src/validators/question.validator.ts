import { z } from "zod";

export const saveAnswersSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().uuid(),
        answerText: z.string().trim().min(1).max(2_000),
      }),
    )
    .min(1)
    .max(20),
});

export type SaveAnswersInput = z.infer<typeof saveAnswersSchema>;

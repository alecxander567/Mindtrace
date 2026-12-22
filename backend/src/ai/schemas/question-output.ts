import { z } from "zod";

export const generatedQuestionsSchema = z
  .object({
    questions: z
      .array(
        z.object({
          text: z.string().trim().min(5).max(500),
          type: z.enum(["choice", "free_text"]),
          options: z.array(z.string().trim().min(1).max(100)).min(2).max(8).optional(),
        }),
      )
      .min(1)
      .max(5),
  })
  .superRefine((value, ctx) => {
    value.questions.forEach((question, index) => {
      if (question.type === "choice" && !question.options) {
        ctx.addIssue({
          code: "custom",
          path: ["questions", index, "options"],
          message: "Choice questions require options.",
        });
      }
      if (question.type === "free_text" && question.options) {
        ctx.addIssue({
          code: "custom",
          path: ["questions", index, "options"],
          message: "Free-text questions must not have options.",
        });
      }
    });
  });

export type GeneratedQuestionSet = z.infer<typeof generatedQuestionsSchema>;
export type GeneratedQuestion = GeneratedQuestionSet["questions"][number];

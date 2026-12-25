import { prisma } from "../config/prisma.js";
import type { GeneratedQuestion } from "../ai/schemas/question-output.js";

function toCreateData(
  selfReflectionId: string,
  question: GeneratedQuestion,
  displayOrder: number,
) {
  return {
    selfReflectionId,
    questionText: question.text,
    questionType: question.type,
    displayOrder,
    ...(question.options ? { optionsJson: question.options } : {}),
  };
}

export const selfReflectionQuestionRepository = {
  listByReflection(selfReflectionId: string) {
    return prisma.selfReflectionQuestion.findMany({
      where: { selfReflectionId },
      orderBy: { displayOrder: "asc" },
      include: { answer: true },
    });
  },

  /** Replaces every question (and its answers) for a self-reflection. */
  replaceAll(selfReflectionId: string, questions: GeneratedQuestion[]) {
    return prisma.$transaction(async (tx) => {
      await tx.selfReflectionQuestion.deleteMany({ where: { selfReflectionId } });

      for (const [index, question] of questions.entries()) {
        await tx.selfReflectionQuestion.create({
          data: toCreateData(selfReflectionId, question, index),
        });
      }

      return tx.selfReflectionQuestion.findMany({
        where: { selfReflectionId },
        orderBy: { displayOrder: "asc" },
        include: { answer: true },
      });
    });
  },

  /** Appends new questions without touching existing ones or their answers. */
  append(selfReflectionId: string, questions: GeneratedQuestion[], startOrder: number) {
    return prisma.$transaction(async (tx) => {
      for (const [index, question] of questions.entries()) {
        await tx.selfReflectionQuestion.create({
          data: toCreateData(selfReflectionId, question, startOrder + index),
        });
      }

      return tx.selfReflectionQuestion.findMany({
        where: { selfReflectionId },
        orderBy: { displayOrder: "asc" },
        include: { answer: true },
      });
    });
  },

  upsertAnswers(entries: { questionId: string; answerText: string }[]) {
    return prisma.$transaction(
      entries.map((entry) =>
        prisma.selfReflectionQuestionAnswer.upsert({
          where: { questionId: entry.questionId },
          create: { questionId: entry.questionId, answerText: entry.answerText },
          update: { answerText: entry.answerText, answeredAt: new Date() },
        }),
      ),
    );
  },
};

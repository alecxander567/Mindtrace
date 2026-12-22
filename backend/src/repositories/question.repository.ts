import { prisma } from "../config/prisma.js";
import type { GeneratedQuestion } from "../ai/schemas/question-output.js";

function toCreateData(interactionId: string, question: GeneratedQuestion, displayOrder: number) {
  return {
    interactionId,
    questionText: question.text,
    questionType: question.type,
    displayOrder,
    ...(question.options ? { optionsJson: question.options } : {}),
  };
}

export const questionRepository = {
  listByInteraction(interactionId: string) {
    return prisma.followUpQuestion.findMany({
      where: { interactionId },
      orderBy: { displayOrder: "asc" },
      include: { answer: true },
    });
  },

  countByInteraction(interactionId: string) {
    return prisma.followUpQuestion.count({ where: { interactionId } });
  },

  /** Replaces every question (and its answers) for an interaction. */
  replaceAll(interactionId: string, questions: GeneratedQuestion[]) {
    return prisma.$transaction(async (tx) => {
      await tx.followUpQuestion.deleteMany({ where: { interactionId } });

      for (const [index, question] of questions.entries()) {
        await tx.followUpQuestion.create({
          data: toCreateData(interactionId, question, index),
        });
      }

      return tx.followUpQuestion.findMany({
        where: { interactionId },
        orderBy: { displayOrder: "asc" },
        include: { answer: true },
      });
    });
  },

  /** Appends new questions without touching existing ones or their answers. */
  append(interactionId: string, questions: GeneratedQuestion[], startOrder: number) {
    return prisma.$transaction(async (tx) => {
      for (const [index, question] of questions.entries()) {
        await tx.followUpQuestion.create({
          data: toCreateData(interactionId, question, startOrder + index),
        });
      }

      return tx.followUpQuestion.findMany({
        where: { interactionId },
        orderBy: { displayOrder: "asc" },
        include: { answer: true },
      });
    });
  },

  upsertAnswers(entries: { questionId: string; answerText: string }[]) {
    return prisma.$transaction(
      entries.map((entry) =>
        prisma.questionAnswer.upsert({
          where: { questionId: entry.questionId },
          create: { questionId: entry.questionId, answerText: entry.answerText },
          update: { answerText: entry.answerText, answeredAt: new Date() },
        }),
      ),
    );
  },
};

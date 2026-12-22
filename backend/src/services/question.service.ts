import { getAiProvider } from "../ai/providers/index.js";
import { generatedQuestionsSchema } from "../ai/schemas/question-output.js";
import type { GeneratedQuestion } from "../ai/schemas/question-output.js";
import type { QuestionPromptInput } from "../ai/prompts/question-generation.js";
import { interactionRepository } from "../repositories/interaction.repository.js";
import { questionRepository } from "../repositories/question.repository.js";
import { ErrorCode } from "../types/error.js";
import { AppError } from "../utils/app-error.js";

async function getOwnedInteraction(userId: string, interactionId: string) {
  const interaction = await interactionRepository.findByIdForUser(interactionId, userId);
  if (!interaction) {
    throw new AppError(404, ErrorCode.NotFound, "Interaction not found.");
  }
  return interaction;
}

async function requestQuestions(input: QuestionPromptInput): Promise<GeneratedQuestion[]> {
  const raw = await getAiProvider().generateQuestions(input);
  const parsed = generatedQuestionsSchema.safeParse(raw);
  if (!parsed.success) {
    throw new AppError(
      502,
      ErrorCode.AiOutputInvalid,
      "The AI response did not pass validation. Try again.",
    );
  }
  return parsed.data.questions;
}

export const questionService = {
  async list(userId: string, interactionId: string) {
    await getOwnedInteraction(userId, interactionId);
    return questionRepository.listByInteraction(interactionId);
  },

  async generate(userId: string, interactionId: string) {
    const interaction = await getOwnedInteraction(userId, interactionId);

    const questions = await requestQuestions({
      observation: interaction.initialObservation,
      context: interaction.context ?? undefined,
      channel: interaction.interactionChannel,
    });

    const saved = await questionRepository.replaceAll(interactionId, questions);
    await interactionRepository.update(interactionId, { status: "pending" });

    return saved;
  },

  async followUp(userId: string, interactionId: string) {
    const interaction = await getOwnedInteraction(userId, interactionId);

    if (interaction.questions.length === 0) {
      throw new AppError(
        422,
        ErrorCode.Unprocessable,
        "Generate the first questions before requesting follow-ups.",
      );
    }

    const previousAnswers = interaction.questions.flatMap((question) =>
      question.answer
        ? [{ question: question.questionText, answer: question.answer.answerText }]
        : [],
    );

    const questions = await requestQuestions({
      observation: interaction.initialObservation,
      context: interaction.context ?? undefined,
      channel: interaction.interactionChannel,
      previousAnswers,
    });

    return questionRepository.append(interactionId, questions, interaction.questions.length);
  },

  async saveAnswers(
    userId: string,
    interactionId: string,
    answers: { questionId: string; answerText: string }[],
  ) {
    const interaction = await getOwnedInteraction(userId, interactionId);
    const questionIds = new Set(interaction.questions.map((question) => question.id));

    if (answers.some((answer) => !questionIds.has(answer.questionId))) {
      throw new AppError(
        422,
        ErrorCode.Unprocessable,
        "One or more questions do not belong to this interaction.",
      );
    }

    await questionRepository.upsertAnswers(answers);
    return questionRepository.listByInteraction(interactionId);
  },
};

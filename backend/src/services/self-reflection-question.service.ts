import { getAiProvider } from "../ai/providers/index.js";
import { generatedQuestionsSchema } from "../ai/schemas/question-output.js";
import type { GeneratedQuestion } from "../ai/schemas/question-output.js";
import type { SelfReflectionQuestionPromptInput } from "../ai/prompts/self-reflection-questions.js";
import { selfReflectionRepository } from "../repositories/self-reflection.repository.js";
import { selfReflectionQuestionRepository } from "../repositories/self-reflection-question.repository.js";
import { ErrorCode } from "../types/error.js";
import { AppError } from "../utils/app-error.js";

type OwnedReflection = NonNullable<
  Awaited<ReturnType<typeof selfReflectionRepository.findByIdForUser>>
>;

async function getOwnedReflection(
  userId: string,
  reflectionId: string,
): Promise<OwnedReflection> {
  const reflection = await selfReflectionRepository.findByIdForUser(reflectionId, userId);
  if (!reflection) {
    throw new AppError(404, ErrorCode.NotFound, "Self-reflection not found.");
  }
  return reflection;
}

async function requestQuestions(
  input: SelfReflectionQuestionPromptInput,
): Promise<GeneratedQuestion[]> {
  const raw = await getAiProvider().generateSelfReflectionQuestions(input);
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

function promptInput(
  reflection: OwnedReflection,
  previousAnswers?: SelfReflectionQuestionPromptInput["previousAnswers"],
): SelfReflectionQuestionPromptInput {
  return {
    whatHappened: reflection.whatHappened,
    howIFelt: reflection.howIFelt ?? undefined,
    context: reflection.context ?? undefined,
    mood: reflection.mood ?? undefined,
    energy: reflection.energy ?? undefined,
    previousAnswers,
  };
}

export const selfReflectionQuestionService = {
  async list(userId: string, reflectionId: string) {
    await getOwnedReflection(userId, reflectionId);
    return selfReflectionQuestionRepository.listByReflection(reflectionId);
  },

  async generate(userId: string, reflectionId: string) {
    const reflection = await getOwnedReflection(userId, reflectionId);

    const questions = await requestQuestions(promptInput(reflection));

    const saved = await selfReflectionQuestionRepository.replaceAll(
      reflectionId,
      questions,
    );
    await selfReflectionRepository.update(reflectionId, { status: "pending" });

    return saved;
  },

  async followUp(userId: string, reflectionId: string) {
    const reflection = await getOwnedReflection(userId, reflectionId);

    if (reflection.questions.length === 0) {
      throw new AppError(
        422,
        ErrorCode.Unprocessable,
        "Generate the first questions before requesting follow-ups.",
      );
    }

    const previousAnswers = reflection.questions.flatMap((question) =>
      question.answer
        ? [{ question: question.questionText, answer: question.answer.answerText }]
        : [],
    );

    const questions = await requestQuestions(
      promptInput(reflection, previousAnswers),
    );

    return selfReflectionQuestionRepository.append(
      reflectionId,
      questions,
      reflection.questions.length,
    );
  },

  async saveAnswers(
    userId: string,
    reflectionId: string,
    answers: { questionId: string; answerText: string }[],
  ) {
    const reflection = await getOwnedReflection(userId, reflectionId);
    const questionIds = new Set(reflection.questions.map((question) => question.id));

    if (answers.some((answer) => !questionIds.has(answer.questionId))) {
      throw new AppError(
        422,
        ErrorCode.Unprocessable,
        "One or more questions do not belong to this self-reflection.",
      );
    }

    await selfReflectionQuestionRepository.upsertAnswers(answers);
    return selfReflectionQuestionRepository.listByReflection(reflectionId);
  },
};

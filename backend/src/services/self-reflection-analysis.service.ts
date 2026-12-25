import { SELF_REFLECTION_ANALYSIS_PROMPT_VERSION } from "../ai/prompts/self-reflection-analysis.js";
import { getAiProvider, getAiProviderInfo } from "../ai/providers/index.js";
import { selfReflectionReportSchema } from "../ai/schemas/self-reflection-output.js";
import type { SelfReflectionReportContent } from "../ai/schemas/self-reflection-output.js";
import { selfReflectionRepository } from "../repositories/self-reflection.repository.js";
import { selfReflectionReportRepository } from "../repositories/self-reflection-report.repository.js";
import { ErrorCode } from "../types/error.js";
import { AppError } from "../utils/app-error.js";

type OwnedReflection = NonNullable<
  Awaited<ReturnType<typeof selfReflectionRepository.findByIdForUser>>
>;
type ReportRow = NonNullable<
  Awaited<ReturnType<typeof selfReflectionReportRepository.findCurrentByReflection>>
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

/**
 * A report is potentially outdated when the reflection text or a question
 * answer changed after it was generated, or when it was generated with an
 * older prompt version than the current one.
 */
function isReportStale(reflection: OwnedReflection, report: ReportRow): boolean {
  if (report.promptVersion !== SELF_REFLECTION_ANALYSIS_PROMPT_VERSION) {
    return true;
  }

  const latestSourceTime = Math.max(
    reflection.updatedAt.getTime(),
    ...reflection.questions
      .filter((question) => question.answer !== null)
      .map((question) => question.answer?.answeredAt.getTime() ?? 0),
  );

  return latestSourceTime > report.generatedAt.getTime();
}

function toReportResponse(report: ReportRow, reflection: OwnedReflection) {
  return {
    id: report.id,
    selfReflectionId: report.selfReflectionId,
    reportVersion: report.reportVersion,
    modelProvider: report.modelProvider,
    modelName: report.modelName,
    promptVersion: report.promptVersion,
    generatedAt: report.generatedAt,
    isCurrent: report.isCurrent,
    isStale: isReportStale(reflection, report),
    content: report.reportJson as unknown as SelfReflectionReportContent,
    // Deterministic facts, computed from records rather than by the model.
    facts: {
      occurredAt: reflection.occurredAt,
      mood: reflection.mood,
      energy: reflection.energy,
      questionCount: reflection.questions.length,
      answeredQuestionCount: reflection.questions.filter(
        (question) => question.answer !== null,
      ).length,
      narrativeIncluded: Boolean(reflection.detailedNarrative?.trim()),
      feelingIncluded: Boolean(reflection.howIFelt?.trim()),
    },
  };
}

export const selfReflectionAnalysisService = {
  async analyze(userId: string, reflectionId: string) {
    const reflection = await getOwnedReflection(userId, reflectionId);

    const input = {
      occurredAt: reflection.occurredAt.toISOString(),
      context: reflection.context ?? undefined,
      whatHappened: reflection.whatHappened,
      howIFelt: reflection.howIFelt ?? undefined,
      narrative: reflection.detailedNarrative ?? undefined,
      interpretation: reflection.interpretation ?? undefined,
      mood: reflection.mood ?? undefined,
      energy: reflection.energy ?? undefined,
      answers: reflection.questions.flatMap((question) =>
        question.answer
          ? [{ question: question.questionText, answer: question.answer.answerText }]
          : [],
      ),
    };

    let parsed = selfReflectionReportSchema.safeParse(
      await getAiProvider().analyzeSelfReflection(input),
    );
    // Models intermittently exceed the report's array/length limits; a fresh
    // generation usually complies, so allow up to two more attempts.
    for (let attempt = 0; !parsed.success && attempt < 2; attempt += 1) {
      parsed = selfReflectionReportSchema.safeParse(
        await getAiProvider().analyzeSelfReflection(input),
      );
    }
    if (!parsed.success) {
      throw new AppError(
        502,
        ErrorCode.AiOutputInvalid,
        "The AI response did not pass validation. Try again.",
      );
    }

    const info = getAiProviderInfo();
    const report = await selfReflectionReportRepository.save({
      selfReflectionId: reflectionId,
      report: parsed.data,
      modelProvider: info.provider,
      modelName: info.model,
      promptVersion: SELF_REFLECTION_ANALYSIS_PROMPT_VERSION,
    });

    // Re-read so the facts reflect the reflection saved with this report.
    const refreshed = await getOwnedReflection(userId, reflectionId);

    return {
      report: toReportResponse(report, refreshed),
      needsMoreContext: parsed.data.missing_context.length > 0,
    };
  },

  async getReport(userId: string, reflectionId: string) {
    const reflection = await getOwnedReflection(userId, reflectionId);
    const report = await selfReflectionReportRepository.findCurrentByReflection(
      reflectionId,
    );

    if (!report) {
      throw new AppError(404, ErrorCode.NotFound, "No self-reflection report exists yet.");
    }

    return toReportResponse(report, reflection);
  },
};

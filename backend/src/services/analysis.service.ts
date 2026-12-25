import { ANALYSIS_PROMPT_VERSION } from "../ai/prompts/interaction-analysis.js";
import { getAiProvider, getAiProviderInfo } from "../ai/providers/index.js";
import { analysisReportSchema } from "../ai/schemas/analysis-output.js";
import type { AnalysisReportContent } from "../ai/schemas/analysis-output.js";
import { analysisRepository } from "../repositories/analysis.repository.js";
import { interactionRepository } from "../repositories/interaction.repository.js";
import { ErrorCode } from "../types/error.js";
import { AppError } from "../utils/app-error.js";

type OwnedInteraction = NonNullable<
  Awaited<ReturnType<typeof interactionRepository.findByIdForUser>>
>;
type ReportRow = NonNullable<
  Awaited<ReturnType<typeof analysisRepository.findCurrentByInteraction>>
>;

async function getOwnedInteraction(
  userId: string,
  interactionId: string,
): Promise<OwnedInteraction> {
  const interaction = await interactionRepository.findByIdForUser(interactionId, userId);
  if (!interaction) {
    throw new AppError(404, ErrorCode.NotFound, "Interaction not found.");
  }
  return interaction;
}

/**
 * A report is potentially outdated when the interaction text, a question
 * answer, or an observation changed after it was generated, or when it was
 * generated with an older prompt version than the current one.
 */
function isReportStale(interaction: OwnedInteraction, report: ReportRow): boolean {
  if (report.promptVersion !== ANALYSIS_PROMPT_VERSION) {
    return true;
  }

  const latestSourceTime = Math.max(
    interaction.updatedAt.getTime(),
    ...interaction.questions
      .filter((question) => question.answer !== null)
      .map((question) => question.answer?.answeredAt.getTime() ?? 0),
    ...interaction.observations.map((observation) => observation.updatedAt.getTime()),
  );

  return latestSourceTime > report.generatedAt.getTime();
}

function toReportResponse(report: ReportRow, interaction: OwnedInteraction) {
  return {
    id: report.id,
    interactionId: report.interactionId,
    reportVersion: report.reportVersion,
    modelProvider: report.modelProvider,
    modelName: report.modelName,
    promptVersion: report.promptVersion,
    generatedAt: report.generatedAt,
    isCurrent: report.isCurrent,
    isStale: isReportStale(interaction, report),
    content: report.reportJson as unknown as AnalysisReportContent,
    // Source records this report was built from, so conclusions stay traceable.
    evidence: interaction.observations.map((observation) => ({
      id: observation.id,
      description: observation.description,
      category: observation.category,
      polarity: observation.polarity,
      sourceType: observation.sourceType,
    })),
    // Deterministic facts, computed from records rather than by the model.
    facts: {
      channel: interaction.interactionChannel,
      occurredAt: interaction.occurredAt,
      questionCount: interaction.questions.length,
      answeredQuestionCount: interaction.questions.filter(
        (question) => question.answer !== null,
      ).length,
      observationCount: interaction.observations.length,
      // AI-first workflow: the AI extracts and reviews observations during
      // analysis and there is no separate user review step, so every recorded
      // observation counts as reviewed.
      reviewedObservationCount: interaction.observations.length,
      narrativeIncluded: Boolean(interaction.detailedNarrative?.trim()),
    },
  };
}

export const analysisService = {
  async analyze(userId: string, interactionId: string) {
    const interaction = await getOwnedInteraction(userId, interactionId);

    const input = {
      channel: interaction.interactionChannel,
      occurredAt: interaction.occurredAt.toISOString(),
      context: interaction.context ?? undefined,
      initialObservation: interaction.initialObservation,
      narrative: interaction.detailedNarrative ?? undefined,
      reflection: interaction.userReflection ?? undefined,
      interpretation: interaction.userInterpretation ?? undefined,
      answers: interaction.questions.flatMap((question) =>
        question.answer
          ? [{ question: question.questionText, answer: question.answer.answerText }]
          : [],
      ),
      observations: interaction.observations.map((observation) => ({
        description: observation.description,
        category: observation.category,
        polarity: observation.polarity,
        sourceType: observation.sourceType,
      })),
    };

    let parsed = analysisReportSchema.safeParse(
      await getAiProvider().analyzeInteraction(input),
    );
    // Models intermittently exceed the report's array/length limits; a fresh
    // generation usually complies, so allow up to two more attempts.
    for (let attempt = 0; !parsed.success && attempt < 2; attempt += 1) {
      parsed = analysisReportSchema.safeParse(
        await getAiProvider().analyzeInteraction(input),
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
    const report = await analysisRepository.save({
      interactionId,
      report: parsed.data,
      modelProvider: info.provider,
      modelName: info.model,
      promptVersion: ANALYSIS_PROMPT_VERSION,
    });

    // Re-read so the facts reflect the observations saved with this report.
    const refreshed = await getOwnedInteraction(userId, interactionId);

    return {
      report: toReportResponse(report, refreshed),
      needsMoreContext: parsed.data.missing_context.length > 0,
    };
  },

  async getReport(userId: string, interactionId: string) {
    const interaction = await getOwnedInteraction(userId, interactionId);
    const report = await analysisRepository.findCurrentByInteraction(interactionId);

    if (!report) {
      throw new AppError(404, ErrorCode.NotFound, "No analysis report exists yet.");
    }

    return toReportResponse(report, interaction);
  },
};

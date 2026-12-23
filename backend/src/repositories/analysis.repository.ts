import type { AnalysisReportContent } from "../ai/schemas/analysis-output.js";
import { prisma } from "../config/prisma.js";
import { ObservationSourceType } from "../types/domain.js";

interface SaveAnalysisInput {
  interactionId: string;
  report: AnalysisReportContent;
  modelProvider: string;
  modelName: string;
  promptVersion: string;
}

export const analysisRepository = {
  findCurrentByInteraction(interactionId: string) {
    return prisma.analysisReport.findFirst({
      where: { interactionId, isCurrent: true },
      orderBy: { reportVersion: "desc" },
    });
  },

  /**
   * Persists a new report version, retires older versions, refreshes
   * unreviewed AI observations, and marks the interaction analyzed, all in
   * one transaction. User-confirmed observations are never overwritten.
   */
  save({ interactionId, report, modelProvider, modelName, promptVersion }: SaveAnalysisInput) {
    return prisma.$transaction(async (tx) => {
      // Update the interaction first so its updatedAt never postdates the
      // report and immediately marks it stale.
      await tx.interaction.update({
        where: { id: interactionId },
        data: { status: "analyzed" },
      });

      const latest = await tx.analysisReport.aggregate({
        where: { interactionId },
        _max: { reportVersion: true },
      });

      await tx.analysisReport.updateMany({
        where: { interactionId, isCurrent: true },
        data: { isCurrent: false },
      });

      // Refresh the AI observations before creating the report so their
      // timestamps never postdate it and immediately mark it stale.
      await tx.behaviorObservation.deleteMany({
        where: { interactionId, sourceType: ObservationSourceType.AiExtracted },
      });

      if (report.observations.length > 0) {
        await tx.behaviorObservation.createMany({
          data: report.observations.map((observation) => ({
            interactionId,
            category: observation.category,
            description: observation.description,
            polarity: observation.polarity,
            sourceType: ObservationSourceType.AiExtracted,
          })),
        });
      }

      const saved = await tx.analysisReport.create({
        data: {
          interactionId,
          reportVersion: (latest._max.reportVersion ?? 0) + 1,
          modelProvider,
          modelName,
          promptVersion,
          reportJson: report,
          isCurrent: true,
        },
      });

      return saved;
    });
  },
};

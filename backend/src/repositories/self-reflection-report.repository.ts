import { prisma } from "../config/prisma.js";
import type { SelfReflectionReportContent } from "../ai/schemas/self-reflection-output.js";

interface SaveSelfReflectionReportInput {
  selfReflectionId: string;
  report: SelfReflectionReportContent;
  modelProvider: string;
  modelName: string;
  promptVersion: string;
}

export const selfReflectionReportRepository = {
  findCurrentByReflection(selfReflectionId: string) {
    return prisma.selfReflectionReport.findFirst({
      where: { selfReflectionId, isCurrent: true },
      orderBy: { reportVersion: "desc" },
    });
  },

  /**
   * Persists a new report version, retires older versions, and marks the
   * self-reflection analyzed, all in one transaction.
   */
  save({
    selfReflectionId,
    report,
    modelProvider,
    modelName,
    promptVersion,
  }: SaveSelfReflectionReportInput) {
    return prisma.$transaction(async (tx) => {
      // Update the reflection first so its updatedAt never postdates the
      // report and immediately marks it stale.
      await tx.selfReflection.update({
        where: { id: selfReflectionId },
        data: { status: "analyzed" },
      });

      const latest = await tx.selfReflectionReport.aggregate({
        where: { selfReflectionId },
        _max: { reportVersion: true },
      });

      await tx.selfReflectionReport.updateMany({
        where: { selfReflectionId, isCurrent: true },
        data: { isCurrent: false },
      });

      return tx.selfReflectionReport.create({
        data: {
          selfReflectionId,
          reportVersion: (latest._max.reportVersion ?? 0) + 1,
          modelProvider,
          modelName,
          promptVersion,
          reportJson: report,
          isCurrent: true,
        },
      });
    });
  },
};

import { prisma } from "../config/prisma.js";
import type {
  CalculatedPattern,
  PatternSourceObservation,
} from "../services/pattern-calculator.js";

export const patternRepository = {
  async listSourceObservations(
    userId: string,
    personId: string,
  ): Promise<PatternSourceObservation[]> {
    const rows = await prisma.behaviorObservation.findMany({
      where: { interaction: { userId, personProfileId: personId } },
      include: {
        interaction: {
          select: { id: true, occurredAt: true, interactionChannel: true },
        },
      },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    });

    return rows.map((row) => ({
      id: row.id,
      category: row.category,
      description: row.description,
      polarity: row.polarity,
      sourceType: row.sourceType,
      occurredAt: row.interaction.occurredAt,
      interactionId: row.interaction.id,
      interactionChannel: row.interaction.interactionChannel,
    }));
  },

  countRelevantInteractions(personId: string) {
    return prisma.interaction.count({ where: { personProfileId: personId } });
  },

  /** Reconciles the cached pattern summaries with the current source records. */
  replaceForProfile(
    userId: string,
    personId: string,
    patterns: CalculatedPattern[],
  ): Promise<void> {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.behaviorPattern.findMany({
        where: { personProfileId: personId },
        select: { id: true, category: true },
      });

      const keptCategories = new Set(patterns.map((pattern) => pattern.category));
      const obsoleteIds = existing
        .filter((pattern) => !keptCategories.has(pattern.category))
        .map((pattern) => pattern.id);
      if (obsoleteIds.length > 0) {
        await tx.behaviorPattern.deleteMany({ where: { id: { in: obsoleteIds } } });
      }

      for (const pattern of patterns) {
        const saved = await tx.behaviorPattern.upsert({
          where: {
            personProfileId_category: {
              personProfileId: personId,
              category: pattern.category,
            },
          },
          create: {
            userId,
            personProfileId: personId,
            category: pattern.category,
            summary: pattern.summary,
            frequencyLabel: pattern.frequencyLabel,
            occurrenceCount: pattern.occurrenceCount,
            relevantInteractionCount: pattern.relevantInteractionCount,
            firstObservedAt: pattern.firstObservedAt,
            lastObservedAt: pattern.lastObservedAt,
          },
          update: {
            summary: pattern.summary,
            frequencyLabel: pattern.frequencyLabel,
            occurrenceCount: pattern.occurrenceCount,
            relevantInteractionCount: pattern.relevantInteractionCount,
            firstObservedAt: pattern.firstObservedAt,
            lastObservedAt: pattern.lastObservedAt,
          },
        });

        await tx.patternOccurrence.deleteMany({
          where: {
            behaviorPatternId: saved.id,
            behaviorObservationId: { notIn: pattern.observationIds },
          },
        });

        if (pattern.observationIds.length > 0) {
          await tx.patternOccurrence.createMany({
            data: pattern.observationIds.map((observationId) => ({
              behaviorPatternId: saved.id,
              behaviorObservationId: observationId,
            })),
            skipDuplicates: true,
          });
        }
      }
    });
  },

  listForProfile(personId: string) {
    return prisma.behaviorPattern.findMany({
      where: { personProfileId: personId },
      orderBy: { category: "asc" },
      include: {
        occurrences: {
          include: {
            behaviorObservation: {
              include: {
                interaction: {
                  select: { id: true, occurredAt: true, interactionChannel: true },
                },
              },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });
  },
};

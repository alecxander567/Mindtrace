import { prisma } from "../config/prisma.js";

export const accountRepository = {
  /**
   * Full owner-visible export. Deliberately excludes password hashes and
   * refresh tokens.
   */
  exportForUser(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        createdAt: true,
        updatedAt: true,
        personProfiles: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            displayName: true,
            relationshipType: true,
            privateNotes: true,
            monitoringStatus: true,
            createdAt: true,
            updatedAt: true,
            interactions: {
              orderBy: { occurredAt: "asc" },
              select: {
                id: true,
                occurredAt: true,
                interactionChannel: true,
                context: true,
                initialObservation: true,
                detailedNarrative: true,
                userReflection: true,
                userInterpretation: true,
                status: true,
                createdAt: true,
                updatedAt: true,
                questions: {
                  orderBy: { displayOrder: "asc" },
                  select: {
                    id: true,
                    questionText: true,
                    questionType: true,
                    optionsJson: true,
                    displayOrder: true,
                    createdAt: true,
                    answer: {
                      select: { id: true, answerText: true, answeredAt: true },
                    },
                  },
                },
                observations: {
                  orderBy: { createdAt: "asc" },
                  select: {
                    id: true,
                    category: true,
                    description: true,
                    polarity: true,
                    sourceType: true,
                    createdAt: true,
                    updatedAt: true,
                  },
                },
                reports: {
                  orderBy: { reportVersion: "asc" },
                  select: {
                    id: true,
                    reportVersion: true,
                    modelProvider: true,
                    modelName: true,
                    promptVersion: true,
                    reportJson: true,
                    generatedAt: true,
                    isCurrent: true,
                  },
                },
              },
            },
            behaviorPatterns: {
              orderBy: { category: "asc" },
              select: {
                id: true,
                category: true,
                summary: true,
                frequencyLabel: true,
                occurrenceCount: true,
                relevantInteractionCount: true,
                firstObservedAt: true,
                lastObservedAt: true,
                updatedAt: true,
                occurrences: {
                  select: { id: true, behaviorObservationId: true },
                },
              },
            },
          },
        },
        selfReflections: {
          orderBy: { occurredAt: "asc" },
          select: {
            id: true,
            occurredAt: true,
            mood: true,
            energy: true,
            context: true,
            whatHappened: true,
            howIFelt: true,
            detailedNarrative: true,
            interpretation: true,
            status: true,
            createdAt: true,
            updatedAt: true,
            questions: {
              orderBy: { displayOrder: "asc" },
              select: {
                id: true,
                questionText: true,
                questionType: true,
                optionsJson: true,
                displayOrder: true,
                createdAt: true,
                answer: {
                  select: { id: true, answerText: true, answeredAt: true },
                },
              },
            },
            reports: {
              orderBy: { reportVersion: "asc" },
              select: {
                id: true,
                reportVersion: true,
                modelProvider: true,
                modelName: true,
                promptVersion: true,
                reportJson: true,
                generatedAt: true,
                isCurrent: true,
              },
            },
          },
        },
      },
    });
  },

  /** Hard delete; foreign keys cascade to every private record and session. */
  deleteUser(userId: string) {
    return prisma.user.delete({ where: { id: userId } });
  },
};

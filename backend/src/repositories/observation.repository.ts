import type { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";

interface ListByPersonInput {
  userId: string;
  personId: string;
  category?: string;
  limit: number;
  cursor?: string;
}

export const observationRepository = {
  listByInteraction(interactionId: string) {
    return prisma.behaviorObservation.findMany({
      where: { interactionId },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    });
  },

  async listByPerson({ userId, personId, category, limit, cursor }: ListByPersonInput) {
    const items = await prisma.behaviorObservation.findMany({
      where: {
        interaction: { userId, personProfileId: personId },
        ...(category ? { category } : {}),
      },
      include: {
        interaction: { select: { id: true, occurredAt: true, interactionChannel: true } },
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });

    const hasMore = items.length > limit;
    const page = hasMore ? items.slice(0, limit) : items;

    return {
      items: page,
      nextCursor: hasMore ? (page[page.length - 1]?.id ?? null) : null,
    };
  },

  findByIdForUser(id: string, userId: string) {
    return prisma.behaviorObservation.findFirst({
      where: { id, interaction: { userId } },
      include: {
        interaction: { select: { id: true, personProfileId: true, occurredAt: true } },
      },
    });
  },

  create(data: Prisma.BehaviorObservationUncheckedCreateInput) {
    return prisma.behaviorObservation.create({ data });
  },

  update(id: string, data: Prisma.BehaviorObservationUpdateInput) {
    return prisma.behaviorObservation.update({ where: { id }, data });
  },

  delete(id: string) {
    return prisma.behaviorObservation.delete({ where: { id } });
  },
};

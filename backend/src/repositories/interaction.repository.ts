import type { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";

const withQuestions = {
  questions: {
    orderBy: { displayOrder: "asc" },
    include: { answer: true },
  },
  observations: {
    orderBy: { createdAt: "asc" },
  },
} satisfies Prisma.InteractionInclude;

interface ListByPersonInput {
  userId: string;
  personId: string;
  limit: number;
  cursor?: string;
}

export const interactionRepository = {
  async listByPerson({ userId, personId, limit, cursor }: ListByPersonInput) {
    const items = await prisma.interaction.findMany({
      where: { userId, personProfileId: personId },
      orderBy: [{ occurredAt: "desc" }, { id: "desc" }],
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
    return prisma.interaction.findFirst({
      where: { id, userId },
      include: withQuestions,
    });
  },

  create(data: Prisma.InteractionUncheckedCreateInput) {
    return prisma.interaction.create({ data, include: withQuestions });
  },

  update(id: string, data: Prisma.InteractionUpdateInput) {
    return prisma.interaction.update({ where: { id }, data, include: withQuestions });
  },

  delete(id: string) {
    return prisma.interaction.delete({ where: { id } });
  },
};

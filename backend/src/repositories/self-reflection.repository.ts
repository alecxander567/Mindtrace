import type { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";

const withQuestions = {
  questions: {
    orderBy: { displayOrder: "asc" },
    include: { answer: true },
  },
} satisfies Prisma.SelfReflectionInclude;

interface ListByUserInput {
  userId: string;
  limit: number;
  cursor?: string;
}

export const selfReflectionRepository = {
  async listByUser({ userId, limit, cursor }: ListByUserInput) {
    const items = await prisma.selfReflection.findMany({
      where: { userId },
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
    return prisma.selfReflection.findFirst({
      where: { id, userId },
      include: withQuestions,
    });
  },

  create(data: Prisma.SelfReflectionUncheckedCreateInput) {
    return prisma.selfReflection.create({ data, include: withQuestions });
  },

  update(id: string, data: Prisma.SelfReflectionUpdateInput) {
    return prisma.selfReflection.update({ where: { id }, data, include: withQuestions });
  },

  delete(id: string) {
    return prisma.selfReflection.delete({ where: { id } });
  },
};

import { prisma } from "../config/prisma.js";
import type { TimelineQuery } from "../validators/timeline.validator.js";

interface TimelineInput extends TimelineQuery {
  userId: string;
  personId: string;
}

export const timelineRepository = {
  /** Chronological interactions with linked observations and report metadata. */
  async list({
    userId,
    personId,
    limit,
    cursor,
    from,
    to,
    channel,
    status,
    category,
  }: TimelineInput) {
    const items = await prisma.interaction.findMany({
      where: {
        userId,
        personProfileId: personId,
        ...(from || to
          ? {
              occurredAt: {
                ...(from ? { gte: from } : {}),
                ...(to ? { lt: to } : {}),
              },
            }
          : {}),
        ...(channel ? { interactionChannel: channel } : {}),
        ...(status ? { status } : {}),
        ...(category ? { observations: { some: { category } } } : {}),
      },
      include: {
        observations: { orderBy: { createdAt: "asc" } },
        reports: {
          where: { isCurrent: true },
          orderBy: { reportVersion: "desc" },
          take: 1,
          select: {
            id: true,
            reportVersion: true,
            generatedAt: true,
          },
        },
      },
      orderBy: [{ occurredAt: "asc" }, { id: "asc" }],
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
};

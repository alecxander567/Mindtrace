import { personRepository } from "../repositories/person.repository.js";
import { timelineRepository } from "../repositories/timeline.repository.js";
import { ErrorCode } from "../types/error.js";
import { AppError } from "../utils/app-error.js";
import type { TimelineQuery } from "../validators/timeline.validator.js";

export const timelineService = {
  async list(userId: string, personId: string, query: TimelineQuery) {
    const person = await personRepository.findByIdForUser(personId, userId);
    if (!person) {
      throw new AppError(404, ErrorCode.NotFound, "Person profile not found.");
    }

    const { items, nextCursor } = await timelineRepository.list({
      ...query,
      userId,
      personId,
    });

    return { items, meta: { nextCursor, hasMore: nextCursor !== null } };
  },
};

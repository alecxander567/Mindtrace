import { selfReflectionRepository } from "../repositories/self-reflection.repository.js";
import { ErrorCode } from "../types/error.js";
import { AppError } from "../utils/app-error.js";
import type {
  CreateSelfReflectionInput,
  UpdateSelfReflectionInput,
} from "../validators/self-reflection.validator.js";
import type { PaginationQuery } from "../validators/common.js";

async function getOwned(userId: string, reflectionId: string) {
  const reflection = await selfReflectionRepository.findByIdForUser(reflectionId, userId);
  if (!reflection) {
    throw new AppError(404, ErrorCode.NotFound, "Self-reflection not found.");
  }
  return reflection;
}

export const selfReflectionService = {
  async list(userId: string, pagination: PaginationQuery) {
    const { items, nextCursor } = await selfReflectionRepository.listByUser({
      userId,
      limit: pagination.limit,
      cursor: pagination.cursor,
    });
    return { items, meta: { nextCursor, hasMore: nextCursor !== null } };
  },

  async create(userId: string, input: CreateSelfReflectionInput) {
    return selfReflectionRepository.create({
      userId,
      ...input,
    });
  },

  get: getOwned,

  async update(userId: string, reflectionId: string, input: UpdateSelfReflectionInput) {
    await getOwned(userId, reflectionId);
    return selfReflectionRepository.update(reflectionId, input);
  },

  async remove(userId: string, reflectionId: string) {
    await getOwned(userId, reflectionId);
    await selfReflectionRepository.delete(reflectionId);
  },
};

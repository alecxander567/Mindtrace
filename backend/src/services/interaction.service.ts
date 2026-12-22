import { interactionRepository } from "../repositories/interaction.repository.js";
import { personRepository } from "../repositories/person.repository.js";
import { ErrorCode } from "../types/error.js";
import { AppError } from "../utils/app-error.js";
import type {
  CreateInteractionInput,
  UpdateInteractionInput,
} from "../validators/interaction.validator.js";
import type { PaginationQuery } from "../validators/common.js";

async function ensurePersonOwned(userId: string, personId: string): Promise<void> {
  const person = await personRepository.findByIdForUser(personId, userId);
  if (!person) {
    throw new AppError(404, ErrorCode.NotFound, "Person profile not found.");
  }
}

async function getOwned(userId: string, interactionId: string) {
  const interaction = await interactionRepository.findByIdForUser(interactionId, userId);
  if (!interaction) {
    throw new AppError(404, ErrorCode.NotFound, "Interaction not found.");
  }
  return interaction;
}

export const interactionService = {
  async list(userId: string, personId: string, pagination: PaginationQuery) {
    await ensurePersonOwned(userId, personId);
    const { items, nextCursor } = await interactionRepository.listByPerson({
      userId,
      personId,
      limit: pagination.limit,
      cursor: pagination.cursor,
    });
    return { items, meta: { nextCursor, hasMore: nextCursor !== null } };
  },

  async create(userId: string, personId: string, input: CreateInteractionInput) {
    await ensurePersonOwned(userId, personId);
    return interactionRepository.create({
      userId,
      personProfileId: personId,
      ...input,
    });
  },

  get: getOwned,

  async update(userId: string, interactionId: string, input: UpdateInteractionInput) {
    await getOwned(userId, interactionId);
    return interactionRepository.update(interactionId, input);
  },

  async remove(userId: string, interactionId: string) {
    await getOwned(userId, interactionId);
    await interactionRepository.delete(interactionId);
  },
};

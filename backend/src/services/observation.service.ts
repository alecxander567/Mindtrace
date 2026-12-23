import { interactionRepository } from "../repositories/interaction.repository.js";
import { observationRepository } from "../repositories/observation.repository.js";
import { personRepository } from "../repositories/person.repository.js";
import { ErrorCode } from "../types/error.js";
import { ObservationSourceType } from "../types/domain.js";
import { AppError } from "../utils/app-error.js";
import type {
  CreateObservationInput,
  ListObservationsQuery,
  UpdateObservationInput,
} from "../validators/observation.validator.js";

async function ensurePersonOwned(userId: string, personId: string): Promise<void> {
  const person = await personRepository.findByIdForUser(personId, userId);
  if (!person) {
    throw new AppError(404, ErrorCode.NotFound, "Person profile not found.");
  }
}

async function getOwnedObservation(userId: string, observationId: string) {
  const observation = await observationRepository.findByIdForUser(observationId, userId);
  if (!observation) {
    throw new AppError(404, ErrorCode.NotFound, "Observation not found.");
  }
  return observation;
}

export const observationService = {
  async listByInteraction(userId: string, interactionId: string) {
    const interaction = await interactionRepository.findByIdForUser(interactionId, userId);
    if (!interaction) {
      throw new AppError(404, ErrorCode.NotFound, "Interaction not found.");
    }
    return observationRepository.listByInteraction(interactionId);
  },

  async listByPerson(userId: string, personId: string, query: ListObservationsQuery) {
    await ensurePersonOwned(userId, personId);
    const { items, nextCursor } = await observationRepository.listByPerson({
      userId,
      personId,
      category: query.category,
      limit: query.limit,
      cursor: query.cursor,
    });

    return { items, meta: { nextCursor, hasMore: nextCursor !== null } };
  },

  async create(userId: string, personId: string, input: CreateObservationInput) {
    await ensurePersonOwned(userId, personId);

    const interaction = await interactionRepository.findByIdForUser(
      input.interactionId,
      userId,
    );
    if (!interaction || interaction.personProfileId !== personId) {
      throw new AppError(
        404,
        ErrorCode.NotFound,
        "Interaction not found for this person profile.",
      );
    }

    return observationRepository.create({
      interactionId: interaction.id,
      category: input.category,
      description: input.description,
      polarity: input.polarity,
      sourceType: ObservationSourceType.UserEntered,
    });
  },

  /**
   * Reviewing an AI extraction (confirming or correcting it) promotes it to
   * user_confirmed. User-entered observations keep their source.
   */
  async update(userId: string, observationId: string, input: UpdateObservationInput) {
    const observation = await getOwnedObservation(userId, observationId);

    const reviewed =
      input.confirm === true ||
      input.description !== undefined ||
      input.category !== undefined ||
      input.polarity !== undefined;

    const sourceType =
      reviewed && observation.sourceType === ObservationSourceType.AiExtracted
        ? ObservationSourceType.UserConfirmed
        : observation.sourceType;

    return observationRepository.update(observationId, {
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.category !== undefined ? { category: input.category } : {}),
      ...(input.polarity !== undefined ? { polarity: input.polarity } : {}),
      sourceType,
    });
  },

  async remove(userId: string, observationId: string) {
    await getOwnedObservation(userId, observationId);
    await observationRepository.delete(observationId);
  },
};

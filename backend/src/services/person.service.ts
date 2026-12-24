import { personRepository } from "../repositories/person.repository.js";
import { ErrorCode } from "../types/error.js";
import { AppError } from "../utils/app-error.js";
import type { CreatePersonInput, UpdatePersonInput } from "../validators/person.validator.js";

async function getOwned(userId: string, personId: string) {
  const person = await personRepository.findByIdForUser(personId, userId);
  if (!person) {
    throw new AppError(404, ErrorCode.NotFound, "Person profile not found.");
  }
  return person;
}

export const personService = {
  list(userId: string, status?: string) {
    return personRepository.listByUser(userId, status);
  },

  create(userId: string, input: CreatePersonInput) {
    return personRepository.create({ userId, ...input });
  },

  get: getOwned,

  async update(userId: string, personId: string, input: UpdatePersonInput) {
    await getOwned(userId, personId);
    return personRepository.update(personId, input);
  },

  async archive(userId: string, personId: string) {
    await getOwned(userId, personId);
    return personRepository.update(personId, { monitoringStatus: "archived" });
  },

  async restore(userId: string, personId: string) {
    await getOwned(userId, personId);
    return personRepository.update(personId, { monitoringStatus: "active" });
  },

  async remove(userId: string, personId: string) {
    await getOwned(userId, personId);
    await personRepository.delete(personId);
  },
};

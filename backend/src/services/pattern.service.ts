import { patternRepository } from "../repositories/pattern.repository.js";
import { personRepository } from "../repositories/person.repository.js";
import { ErrorCode } from "../types/error.js";
import { AppError } from "../utils/app-error.js";
import { calculatePatterns } from "./pattern-calculator.js";

export const patternService = {
  /**
   * Recalculates the cached pattern summaries from source observations and
   * returns them with their evidence links. Counts are always computed by
   * application code, never by the AI.
   */
  async summarize(userId: string, personId: string) {
    const person = await personRepository.findByIdForUser(personId, userId);
    if (!person) {
      throw new AppError(404, ErrorCode.NotFound, "Person profile not found.");
    }

    const [observations, relevantInteractionCount] = await Promise.all([
      patternRepository.listSourceObservations(userId, personId),
      patternRepository.countRelevantInteractions(personId),
    ]);

    const calculated = calculatePatterns(observations, relevantInteractionCount);
    await patternRepository.replaceForProfile(userId, personId, calculated);

    return patternRepository.listForProfile(personId);
  },
};

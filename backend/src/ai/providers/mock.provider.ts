import type { AiProvider } from "./types.js";

/** Deterministic provider used in tests and when AI_PROVIDER=mock. */
export const mockProvider: AiProvider = {
  generateQuestions(input) {
    const questions = [
      {
        text: "Was this the first time you noticed something like this with this person?",
        type: "choice" as const,
        options: ["Yes", "No", "Unsure", "Not applicable"],
      },
      {
        text: "What happened right before the interaction?",
        type: "free_text" as const,
      },
      {
        text: input.previousAnswers?.length
          ? "Do your earlier answers suggest another explanation worth checking?"
          : "Did anything else at the time offer a different explanation for their behavior?",
        type: "free_text" as const,
      },
    ];

    return Promise.resolve({ questions });
  },
};

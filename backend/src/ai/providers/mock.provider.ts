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

  analyzeInteraction(input) {
    const hasNarrative = Boolean(input.narrative?.trim());
    const hasAnswers = Boolean(input.answers?.length);

    return Promise.resolve({
      summary:
        "They changed the subject right after you shared something important, but stayed in the conversation and kept responding. Nothing you described shows why they changed the topic.",
      observations: [
        {
          description: "They changed the topic after the user shared something important.",
          category: "dismissiveness",
          polarity: "neutral",
        },
        {
          description: "They kept responding and stayed in the conversation.",
          category: "responsiveness",
          polarity: "positive",
        },
      ],
      possible_interpretations: [
        {
          explanation:
            "They may have been distracted, uncomfortable with the topic, or unsure how to respond.",
          supporting_details: ["The subject changed shortly after the user spoke."],
          limitations: ["Their reason is unknown and was not described."],
        },
      ],
      alternative_explanations: [
        "They may have been preoccupied with something else at the time.",
        "They may have misunderstood what the user wanted to discuss.",
      ],
      missing_context: [
        ...(hasNarrative ? [] : ["A detailed account of what was said and how it ended."]),
        ...(hasAnswers ? [] : ["The user's answers to the clarifying questions."]),
        "Whether they have done this in other conversations.",
      ],
      possible_readings: [
        {
          reading: "They may have felt uncomfortable with the topic you raised.",
          kind: "emotion",
          evidence_strength: "moderate",
          evidence_for: [
            "They changed the subject right after you shared something important.",
          ],
          evidence_against: ["They stayed in the conversation and kept responding."],
        },
        {
          reading: "They may have wanted to move the conversation somewhere easier.",
          kind: "intent",
          evidence_strength: "weak",
          evidence_for: ["The topic changed quickly."],
          evidence_against: [
            "Their reason was not described.",
            "No repeated pattern is recorded yet.",
          ],
        },
        {
          reading: "They may not have realized the topic mattered to you.",
          kind: "motive",
          evidence_strength: "moderate",
          evidence_for: ["Nothing they said showed they noticed your reaction."],
          evidence_against: ["You did not describe telling them it mattered."],
        },
      ],
      suggested_next_steps: [
        "Consider asking them a neutral question about the change in topic.",
        "Notice whether they do the same thing in other contexts before drawing conclusions.",
      ],
      limitations: [
        "This analysis is based only on the user's account of the interaction.",
        "A single interaction cannot establish a pattern.",
      ],
    });
  },
};

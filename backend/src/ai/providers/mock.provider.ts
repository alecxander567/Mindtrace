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

  generateSelfReflectionQuestions(input) {
    const questions = [
      {
        text: "How did you feel right before this happened?",
        type: "free_text" as const,
      },
      {
        text: "What else was going on that day, such as sleep, hunger, or workload?",
        type: "free_text" as const,
      },
      {
        text: input.previousAnswers?.length
          ? "Do your earlier answers suggest another explanation worth checking?"
          : "What helped, even a little, or what was missing in the moment?",
        type: "free_text" as const,
      },
    ];

    return Promise.resolve({ questions });
  },

  analyzeSelfReflection(input) {
    const hasNarrative = Boolean(input.narrative?.trim());
    const hasAnswers = Boolean(input.answers?.length);
    const hasFeelings = Boolean(input.howIFelt?.trim());

    return Promise.resolve({
      summary:
        "You described a difficult part of your day and how it felt at the time. The account shows what you noticed and felt, but it does not by itself establish why you felt that way.",
      reported_feelings: [
        {
          description: hasFeelings
            ? "You described feeling unsettled by what happened."
            : "You did not describe your feelings in words, so they are not assumed here.",
          valence: "negative",
        },
      ],
      possible_explanations: [
        {
          explanation:
            "The events you described, and what was already going on that day, may have shaped how you felt.",
          supporting_details: ["The feelings followed the events you described."],
          limitations: ["Only your account is available; other factors are not described."],
        },
      ],
      possible_emotions: [
        {
          emotion: "You may have felt drained and low on energy.",
          evidence_strength: "moderate",
          evidence_for: ["You described feeling drained by the evening."],
          evidence_against: ["You did not describe how you slept the night before."],
        },
        {
          emotion: "You may have felt flat or unmotivated.",
          evidence_strength: "weak",
          evidence_for: ["You described your day in flat terms."],
          evidence_against: [],
        },
      ],
      alternative_explanations: [
        "Ordinary factors such as sleep, hunger, workload, or timing may also have played a part.",
        "Something earlier in the day may have carried into how this felt.",
      ],
      missing_context: [
        ...(hasNarrative ? [] : ["A detailed account of how the experience unfolded."]),
        ...(hasAnswers ? [] : ["Your answers to the clarifying questions."]),
        ...(hasFeelings ? [] : ["How you felt, in your own words."]),
        "What happened before and after the moment you described.",
      ],
      supportive_next_steps: [
        "Notice what tends to help on days like this, even a little.",
        "Consider talking the experience over with a trusted person.",
      ],
      limitations: [
        "This reflection is based only on your own account of the experience.",
        "A single entry cannot establish a pattern or a cause.",
      ],
    });
  },
};

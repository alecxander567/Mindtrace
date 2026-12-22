import { describe, expect, it } from "vitest";
import { generatedQuestionsSchema } from "../../src/ai/schemas/question-output.js";

describe("generatedQuestionsSchema", () => {
  it("accepts valid model output", () => {
    const result = generatedQuestionsSchema.safeParse({
      questions: [
        {
          text: "Was this the first time this happened?",
          type: "choice",
          options: ["Yes", "No", "Unsure", "Not applicable"],
        },
        { text: "What happened right before?", type: "free_text" },
      ],
    });

    expect(result.success).toBe(true);
  });

  it("rejects a choice question without options", () => {
    const result = generatedQuestionsSchema.safeParse({
      questions: [{ text: "Was this the first time?", type: "choice" }],
    });

    expect(result.success).toBe(false);
  });

  it("rejects options on a free-text question", () => {
    const result = generatedQuestionsSchema.safeParse({
      questions: [{ text: "What happened?", type: "free_text", options: ["A", "B"] }],
    });

    expect(result.success).toBe(false);
  });

  it("rejects an empty or oversized question list", () => {
    expect(generatedQuestionsSchema.safeParse({ questions: [] }).success).toBe(false);

    const sixQuestions = Array.from({ length: 6 }, (_, index) => ({
      text: `Question number ${index}?`,
      type: "free_text",
    }));
    expect(generatedQuestionsSchema.safeParse({ questions: sixQuestions }).success).toBe(false);
  });
});

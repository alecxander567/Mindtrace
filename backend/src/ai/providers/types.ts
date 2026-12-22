import type { QuestionPromptInput } from "../prompts/question-generation.js";

export interface AiProvider {
  /**
   * Returns raw, unvalidated model output. Callers must validate it with
   * generatedQuestionsSchema before persisting anything.
   */
  generateQuestions(input: QuestionPromptInput): Promise<unknown>;
}

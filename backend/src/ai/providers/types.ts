import type { AnalysisPromptInput } from "../prompts/interaction-analysis.js";
import type { QuestionPromptInput } from "../prompts/question-generation.js";
import type { SelfReflectionAnalysisPromptInput } from "../prompts/self-reflection-analysis.js";
import type { SelfReflectionQuestionPromptInput } from "../prompts/self-reflection-questions.js";

export interface AiProvider {
  /**
   * Returns raw, unvalidated model output. Callers must validate it with
   * generatedQuestionsSchema before persisting anything.
   */
  generateQuestions(input: QuestionPromptInput): Promise<unknown>;

  /**
   * Returns raw, unvalidated model output. Callers must validate it with
   * analysisReportSchema before persisting anything.
   */
  analyzeInteraction(input: AnalysisPromptInput): Promise<unknown>;

  /**
   * Returns raw, unvalidated model output. Callers must validate it with
   * generatedQuestionsSchema before persisting anything.
   */
  generateSelfReflectionQuestions(
    input: SelfReflectionQuestionPromptInput,
  ): Promise<unknown>;

  /**
   * Returns raw, unvalidated model output. Callers must validate it with
   * selfReflectionReportSchema before persisting anything.
   */
  analyzeSelfReflection(input: SelfReflectionAnalysisPromptInput): Promise<unknown>;
}

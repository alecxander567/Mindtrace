import { z } from "zod";
import { env } from "../../config/env.js";
import { logger } from "../../config/logger.js";
import { ErrorCode } from "../../types/error.js";
import { AppError } from "../../utils/app-error.js";
import { buildAnalysisPrompt } from "../prompts/interaction-analysis.js";
import { buildQuestionPrompt } from "../prompts/question-generation.js";
import type { AiProvider } from "./types.js";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

const chatCompletionSchema = z.object({
  choices: z
    .array(
      z.object({
        message: z.object({ content: z.string() }),
      }),
    )
    .min(1),
});

/**
 * Sends one prompt to OpenRouter and returns parsed JSON. Only provider
 * metadata is logged on failure: never the prompt or the user's narrative.
 */
async function requestModelJson(system: string, user: string): Promise<unknown> {
  if (!env.AI_API_KEY || !env.AI_MODEL) {
    throw new AppError(
      503,
      ErrorCode.ServiceUnavailable,
      "AI is not configured on the server.",
    );
  }

  let response: Response;

  try {
    response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.AI_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://mindtrace.app",
        "X-Title": "Mindtrace",
      },
      body: JSON.stringify({
        model: env.AI_MODEL,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        temperature: 0.2,
      }),
      signal: AbortSignal.timeout(45_000),
    });
  } catch (fetchError) {
    const timedOut = fetchError instanceof Error && fetchError.name === "AbortError";
    throw new AppError(
      502,
      ErrorCode.AiProviderError,
      timedOut
        ? "The AI took too long to respond. Try again."
        : "The AI provider could not be reached. Try again.",
    );
  }

  if (!response.ok) {
    logger.warn(
      { provider: "openrouter", status: response.status },
      "AI provider request failed",
    );

    if (response.status === 429) {
      throw new AppError(
        429,
        ErrorCode.RateLimited,
        "The AI is busy or the free-tier limit was reached. Try again in a minute.",
      );
    }
    if (response.status === 402) {
      throw new AppError(
        402,
        ErrorCode.AiProviderError,
        "The AI account has no remaining credits.",
      );
    }
    if (response.status === 401 || response.status === 403) {
      throw new AppError(
        503,
        ErrorCode.ServiceUnavailable,
        "AI is not configured correctly on the server.",
      );
    }

    throw new AppError(
      502,
      ErrorCode.AiProviderError,
      "The AI provider returned an error. Try again.",
    );
  }

  const payload: unknown = await response.json();
  const parsed = chatCompletionSchema.safeParse(payload);
  if (!parsed.success) {
    throw new AppError(
      502,
      ErrorCode.AiOutputInvalid,
      "The AI provider returned an unexpected response.",
    );
  }

  const content = parsed.data.choices[0]?.message.content;
  if (!content) {
    throw new AppError(
      502,
      ErrorCode.AiOutputInvalid,
      "The AI provider returned an empty response.",
    );
  }

  try {
    return JSON.parse(content) as unknown;
  } catch {
    throw new AppError(
      502,
      ErrorCode.AiOutputInvalid,
      "The AI provider returned invalid JSON.",
    );
  }
}

export const openRouterProvider: AiProvider = {
  generateQuestions(input) {
    const prompt = buildQuestionPrompt(input);
    return requestModelJson(prompt.system, prompt.user);
  },
  analyzeInteraction(input) {
    const prompt = buildAnalysisPrompt(input);
    return requestModelJson(prompt.system, prompt.user);
  },
};

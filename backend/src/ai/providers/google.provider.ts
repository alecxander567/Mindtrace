import { z } from "zod";
import { env } from "../../config/env.js";
import { logger } from "../../config/logger.js";
import { ErrorCode } from "../../types/error.js";
import { AppError } from "../../utils/app-error.js";
import { buildAnalysisPrompt } from "../prompts/interaction-analysis.js";
import { buildQuestionPrompt } from "../prompts/question-generation.js";
import type { AiProvider } from "./types.js";

const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models";

const generateContentSchema = z.object({
  candidates: z
    .array(
      z.object({
        content: z.object({
          parts: z.array(z.object({ text: z.string() })).min(1),
        }),
      }),
    )
    .min(1),
});

/**
 * Sends one prompt to Gemini and returns parsed JSON. Only provider metadata
 * is logged on failure: never the prompt or the user's narrative.
 */
async function requestModelJson(system: string, user: string): Promise<unknown> {
  if (!env.AI_API_KEY || !env.AI_MODEL) {
    throw new AppError(
      503,
      ErrorCode.ServiceUnavailable,
      "AI is not configured on the server.",
    );
  }

  // Accept both "gemini-x" and the API's "models/gemini-x" form.
  const model = env.AI_MODEL.replace(/^models\//, "");
  let response: Response;

  try {
    response = await fetch(
      `${GEMINI_API_URL}/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: {
          "x-goog-api-key": env.AI_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: user }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
          },
        }),
        signal: AbortSignal.timeout(45_000),
      },
    );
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
      { provider: "google", status: response.status },
      "AI provider request failed",
    );

    if (response.status === 429) {
      throw new AppError(
        429,
        ErrorCode.RateLimited,
        "The AI is busy or the free-tier limit was reached. Try again in a minute.",
      );
    }
    if (response.status === 401 || response.status === 403) {
      throw new AppError(
        503,
        ErrorCode.ServiceUnavailable,
        "AI is not configured correctly on the server.",
      );
    }
    if (response.status === 400 || response.status === 404) {
      throw new AppError(
        502,
        ErrorCode.AiProviderError,
        "The AI model rejected the request. Check AI_MODEL.",
      );
    }

    throw new AppError(
      502,
      ErrorCode.AiProviderError,
      "The AI provider returned an error. Try again.",
    );
  }

  const payload: unknown = await response.json();
  const parsed = generateContentSchema.safeParse(payload);
  if (!parsed.success) {
    throw new AppError(
      502,
      ErrorCode.AiOutputInvalid,
      "The AI provider returned an unexpected response.",
    );
  }

  const content = parsed.data.candidates[0]?.content.parts
    .map((part) => part.text)
    .join("");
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

export const googleProvider: AiProvider = {
  generateQuestions(input) {
    const prompt = buildQuestionPrompt(input);
    return requestModelJson(prompt.system, prompt.user);
  },
  analyzeInteraction(input) {
    const prompt = buildAnalysisPrompt(input);
    return requestModelJson(prompt.system, prompt.user);
  },
};

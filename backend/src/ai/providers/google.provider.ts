import { z } from "zod";
import { env } from "../../config/env.js";
import { logger } from "../../config/logger.js";
import { ErrorCode } from "../../types/error.js";
import { AppError } from "../../utils/app-error.js";
import { buildAnalysisPrompt } from "../prompts/interaction-analysis.js";
import { buildQuestionPrompt } from "../prompts/question-generation.js";
import { buildSelfReflectionAnalysisPrompt } from "../prompts/self-reflection-analysis.js";
import { buildSelfReflectionQuestionPrompt } from "../prompts/self-reflection-questions.js";
import { parseModelJson } from "./parse-json.js";
import type { AiProvider } from "./types.js";

const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models";

const generateContentSchema = z.object({
  candidates: z
    .array(
      z.object({
        finishReason: z.string().optional(),
        content: z.object({
          parts: z.array(z.object({ text: z.string() })).min(1),
        }),
      }),
    )
    .min(1),
});

const TRANSIENT_STATUSES = new Set([500, 502, 503, 504]);
const RETRY_DELAYS_MS = [800, 2000];

type RetryableKind = "transient" | "incomplete" | "invalid-json";

/** A provider failure worth retrying with a fresh generation. */
class RetryableProviderError extends Error {
  constructor(readonly kind: RetryableKind) {
    super(kind);
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Sends one prompt to Gemini and returns parsed JSON. Only provider metadata
 * is logged on failure: never the prompt or the user's narrative.
 */
async function requestModelJsonOnce(system: string, user: string): Promise<unknown> {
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
    if (timedOut) {
      throw new AppError(
        502,
        ErrorCode.AiProviderError,
        "The AI took too long to respond. Try again.",
      );
    }
    // Other network failures (connection resets, DNS blips) are transient.
    throw new RetryableProviderError("transient");
  }

  if (!response.ok) {
    logger.warn(
      { provider: "google", status: response.status },
      "AI provider request failed",
    );

    if (TRANSIENT_STATUSES.has(response.status)) {
      throw new RetryableProviderError("transient");
    }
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

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new RetryableProviderError("invalid-json");
  }
  const parsed = generateContentSchema.safeParse(payload);
  if (!parsed.success) {
    throw new AppError(
      502,
      ErrorCode.AiOutputInvalid,
      "The AI provider returned an unexpected response.",
    );
  }

  const candidate = parsed.data.candidates[0];
  if (candidate?.finishReason === "MAX_TOKENS") {
    // Truncated output can never parse; a fresh generation may complete.
    throw new RetryableProviderError("incomplete");
  }

  const content = candidate?.content.parts.map((part) => part.text).join("");
  if (!content) {
    throw new RetryableProviderError("invalid-json");
  }

  try {
    return parseModelJson(content);
  } catch {
    throw new RetryableProviderError("invalid-json");
  }
}

/**
 * Retries transient provider failures (5xx overload, network errors,
 * truncated or unparseable completions) with a fresh generation. Rate-limit,
 * auth, and configuration errors are not retried.
 */
async function requestModelJson(system: string, user: string): Promise<unknown> {
  let lastKind: RetryableKind = "transient";

  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt += 1) {
    try {
      return await requestModelJsonOnce(system, user);
    } catch (error) {
      if (!(error instanceof RetryableProviderError)) {
        throw error;
      }
      lastKind = error.kind;
      if (attempt < RETRY_DELAYS_MS.length) {
        await delay(RETRY_DELAYS_MS[attempt] ?? 0);
      }
    }
  }

  if (lastKind === "invalid-json") {
    throw new AppError(
      502,
      ErrorCode.AiOutputInvalid,
      "The AI provider returned invalid JSON.",
    );
  }
  if (lastKind === "incomplete") {
    throw new AppError(
      502,
      ErrorCode.AiProviderError,
      "The AI provider returned an incomplete response. Try again.",
    );
  }
  throw new AppError(
    502,
    ErrorCode.AiProviderError,
    "The AI provider returned an error. Try again.",
  );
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
  generateSelfReflectionQuestions(input) {
    const prompt = buildSelfReflectionQuestionPrompt(input);
    return requestModelJson(prompt.system, prompt.user);
  },
  analyzeSelfReflection(input) {
    const prompt = buildSelfReflectionAnalysisPrompt(input);
    return requestModelJson(prompt.system, prompt.user);
  },
};

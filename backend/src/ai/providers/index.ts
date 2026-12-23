import { env } from "../../config/env.js";
import { ErrorCode } from "../../types/error.js";
import { AppError } from "../../utils/app-error.js";
import { googleProvider } from "./google.provider.js";
import { mockProvider } from "./mock.provider.js";
import { openRouterProvider } from "./openrouter.provider.js";
import type { AiProvider } from "./types.js";

export function getAiProvider(): AiProvider {
  switch (env.AI_PROVIDER) {
    case "mock":
      return mockProvider;
    case "openrouter":
      return openRouterProvider;
    case "google":
      return googleProvider;
    default:
      throw new AppError(
        503,
        ErrorCode.ServiceUnavailable,
        "The configured AI provider is not supported.",
      );
  }
}

export interface AiProviderInfo {
  provider: string;
  model: string;
}

/** Metadata stored with each report version; never includes secrets. */
export function getAiProviderInfo(): AiProviderInfo {
  return {
    provider: env.AI_PROVIDER,
    model: env.AI_MODEL ?? "mock",
  };
}

export const ErrorCode = {
  ValidationError: "VALIDATION_ERROR",
  Unauthorized: "UNAUTHORIZED",
  InvalidCredentials: "INVALID_CREDENTIALS",
  Forbidden: "FORBIDDEN",
  NotFound: "NOT_FOUND",
  Conflict: "CONFLICT",
  PayloadTooLarge: "PAYLOAD_TOO_LARGE",
  UnsupportedMediaType: "UNSUPPORTED_MEDIA_TYPE",
  Unprocessable: "UNPROCESSABLE",
  RateLimited: "RATE_LIMITED",
  InternalError: "INTERNAL_ERROR",
  ServiceUnavailable: "SERVICE_UNAVAILABLE",
  AiProviderError: "AI_PROVIDER_ERROR",
  AiOutputInvalid: "AI_OUTPUT_INVALID",
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

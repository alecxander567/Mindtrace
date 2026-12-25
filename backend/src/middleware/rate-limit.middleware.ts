import { rateLimit } from "express-rate-limit";
import type { Request, Response } from "express";
import { env } from "../config/env.js";
import { ErrorCode } from "../types/error.js";
import { getRequestId } from "../utils/request-id.js";

function limitHandler(req: Request, res: Response): void {
  const requestId = getRequestId(req);
  res.status(429).json({
    error: {
      code: ErrorCode.RateLimited,
      message: "Too many requests. Try again later.",
      ...(requestId ? { requestId } : {}),
    },
  });
}

const baseOptions = {
  windowMs: 15 * 60 * 1000,
  standardHeaders: true,
  legacyHeaders: false,
  handler: limitHandler,
};

/**
 * Applies to authentication endpoints per IP. The test environment uses a
 * high limit so functional tests do not trip it.
 */
export const authRateLimiter = rateLimit({
  ...baseOptions,
  limit: env.NODE_ENV === "test" ? 10_000 : 20,
});

/** Applies to expensive AI endpoints per IP/user. */
export const aiRateLimiter = rateLimit({
  ...baseOptions,
  limit: env.NODE_ENV === "test" ? 10_000 : 20,
});

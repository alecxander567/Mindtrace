import type { RequestHandler } from "express";
import { ErrorCode } from "../types/error.js";
import { AppError } from "../utils/app-error.js";
import { verifyAccessToken } from "../utils/tokens.js";

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const header = req.header("authorization");
  const [scheme, token] = header?.split(" ") ?? [];

  if (scheme?.toLowerCase() !== "bearer" || !token) {
    next(new AppError(401, ErrorCode.Unauthorized, "Authentication is required."));
    return;
  }

  try {
    req.user = { id: await verifyAccessToken(token) };
    next();
  } catch {
    next(new AppError(401, ErrorCode.Unauthorized, "The access token is invalid or expired."));
  }
};

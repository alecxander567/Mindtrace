import type { Request } from "express";
import { ErrorCode } from "../types/error.js";
import { AppError } from "./app-error.js";

/** Returns the authenticated user ID or throws a 401. */
export function requireUserId(req: Request): string {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(401, ErrorCode.Unauthorized, "Authentication is required.");
  }
  return userId;
}

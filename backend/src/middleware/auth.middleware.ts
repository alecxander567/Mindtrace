import type { RequestHandler } from "express";
import { userRepository } from "../repositories/user.repository.js";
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
    const userId = await verifyAccessToken(token);
    // A valid signature is not enough: the account may have been deleted.
    const user = await userRepository.findById(userId);
    if (!user || user.deletedAt) {
      throw new Error("Account is not available");
    }
    req.user = { id: userId };
    next();
  } catch {
    next(new AppError(401, ErrorCode.Unauthorized, "The access token is invalid or expired."));
  }
};

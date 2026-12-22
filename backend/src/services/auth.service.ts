import { randomUUID } from "node:crypto";
import type { User } from "@prisma/client";
import { env } from "../config/env.js";
import { refreshTokenRepository } from "../repositories/refresh-token.repository.js";
import { userRepository } from "../repositories/user.repository.js";
import type { AuthResult, AuthTokens, PublicUser } from "../types/auth.js";
import { ErrorCode } from "../types/error.js";
import { AppError } from "../utils/app-error.js";
import { parseDuration } from "../utils/duration.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import { generateRefreshToken, hashRefreshToken, signAccessToken } from "../utils/tokens.js";

const INVALID_SESSION_MESSAGE = "The session is invalid or has expired.";

function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

async function issueTokens(userId: string, familyId: string = randomUUID()): Promise<AuthTokens> {
  const refreshToken = generateRefreshToken();
  const expiresAt = new Date(Date.now() + parseDuration(env.JWT_REFRESH_TTL));

  await refreshTokenRepository.create({
    userId,
    familyId,
    tokenHash: hashRefreshToken(refreshToken),
    expiresAt,
  });

  return {
    accessToken: await signAccessToken(userId),
    refreshToken,
    refreshExpiresAt: expiresAt.toISOString(),
  };
}

export const authService = {
  async register(input: { email: string; password: string }): Promise<AuthResult> {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) {
      throw new AppError(409, ErrorCode.Conflict, "An account with this email already exists.");
    }

    const user = await userRepository.create({
      email: input.email,
      passwordHash: await hashPassword(input.password),
    });

    return { user: toPublicUser(user), tokens: await issueTokens(user.id) };
  },

  async login(input: { email: string; password: string }): Promise<AuthResult> {
    const user = await userRepository.findByEmail(input.email);
    const valid = user ? await verifyPassword(user.passwordHash, input.password) : false;

    if (!user || !valid || user.deletedAt) {
      throw new AppError(
        401,
        ErrorCode.InvalidCredentials,
        "Email or password is incorrect.",
      );
    }

    return { user: toPublicUser(user), tokens: await issueTokens(user.id) };
  },

  async refresh(refreshToken: string): Promise<AuthTokens> {
    const stored = await refreshTokenRepository.findByHash(hashRefreshToken(refreshToken));

    if (!stored) {
      throw new AppError(401, ErrorCode.Unauthorized, INVALID_SESSION_MESSAGE);
    }

    // A revoked token being presented again can mean it was stolen and reused.
    // Revoke the whole family rather than issuing a new session.
    if (stored.revokedAt || stored.expiresAt <= new Date()) {
      await refreshTokenRepository.revokeFamily(stored.familyId);
      throw new AppError(401, ErrorCode.Unauthorized, INVALID_SESSION_MESSAGE);
    }

    const nextRefreshToken = generateRefreshToken();
    const expiresAt = new Date(Date.now() + parseDuration(env.JWT_REFRESH_TTL));

    const rotated = await refreshTokenRepository.rotate(stored.id, {
      userId: stored.userId,
      familyId: stored.familyId,
      tokenHash: hashRefreshToken(nextRefreshToken),
      expiresAt,
    });

    if (!rotated) {
      await refreshTokenRepository.revokeFamily(stored.familyId);
      throw new AppError(401, ErrorCode.Unauthorized, INVALID_SESSION_MESSAGE);
    }

    return {
      accessToken: await signAccessToken(stored.userId),
      refreshToken: nextRefreshToken,
      refreshExpiresAt: expiresAt.toISOString(),
    };
  },

  async logout(refreshToken: string): Promise<void> {
    const stored = await refreshTokenRepository.findByHash(hashRefreshToken(refreshToken));
    if (stored) {
      await refreshTokenRepository.revokeFamily(stored.familyId);
    }
  },

  async getCurrentUser(userId: string): Promise<PublicUser> {
    const user = await userRepository.findById(userId);
    if (!user || user.deletedAt) {
      throw new AppError(401, ErrorCode.Unauthorized, "The account is not available.");
    }
    return toPublicUser(user);
  },
};

import type { AuthResult, AuthTokens, PublicUser } from "../types/auth";
import { apiRequest } from "./client";
import { authResultSchema, authTokensSchema, publicUserSchema } from "./schemas";
import { parseOrThrow } from "./parse";

export async function register(email: string, password: string): Promise<AuthResult> {
  const data = await apiRequest<unknown>("/auth/register", {
    method: "POST",
    body: { email, password },
  });
  return parseOrThrow(authResultSchema, data);
}

export async function login(email: string, password: string): Promise<AuthResult> {
  const data = await apiRequest<unknown>("/auth/login", {
    method: "POST",
    body: { email, password },
  });
  return parseOrThrow(authResultSchema, data);
}

export async function refreshTokens(refreshToken: string): Promise<AuthTokens> {
  const data = await apiRequest<unknown>("/auth/refresh", {
    method: "POST",
    body: { refreshToken },
  });
  return parseOrThrow(authTokensSchema, data);
}

export async function logout(refreshToken: string): Promise<void> {
  await apiRequest<void>("/auth/logout", {
    method: "POST",
    body: { refreshToken },
  });
}

export async function getMe(accessToken: string): Promise<PublicUser> {
  const data = await apiRequest<unknown>("/auth/me", { accessToken });
  return parseOrThrow(publicUserSchema, data);
}

import { createHmac, randomBytes } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { env } from "../config/env.js";

const accessSecret = new TextEncoder().encode(env.JWT_ACCESS_SECRET);
const ISSUER = "mindtrace-api";
const AUDIENCE = "mindtrace-mobile";

export async function signAccessToken(userId: string): Promise<string> {
  return new SignJWT({ type: "access" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(env.JWT_ACCESS_TTL)
    .sign(accessSecret);
}

/** Returns the user ID, or throws when the token is invalid or expired. */
export async function verifyAccessToken(token: string): Promise<string> {
  const { payload } = await jwtVerify(token, accessSecret, {
    issuer: ISSUER,
    audience: AUDIENCE,
  });

  if (payload.type !== "access" || typeof payload.sub !== "string") {
    throw new Error("Invalid access token payload");
  }

  return payload.sub;
}

export function generateRefreshToken(): string {
  return randomBytes(48).toString("base64url");
}

/**
 * Refresh tokens are opaque and stored only as an HMAC digest, so a database
 * leak does not expose usable sessions. The refresh secret acts as a pepper.
 */
export function hashRefreshToken(token: string): string {
  return createHmac("sha256", env.JWT_REFRESH_SECRET).update(token).digest("hex");
}

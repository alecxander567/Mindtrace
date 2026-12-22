import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { prisma, resetDatabase } from "../helpers/db.js";

interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: { field: string; message: string }[];
  };
}

interface AuthResponse {
  data: {
    user: { id: string; email: string; createdAt: string; updatedAt: string };
    tokens: { accessToken: string; refreshToken: string; refreshExpiresAt: string };
  };
}

interface TokensResponse {
  data: { accessToken: string; refreshToken: string; refreshExpiresAt: string };
}

const PASSWORD = "correct horse battery staple";
const app = createApp();
const api = request(app);

async function register(email = "user@example.com"): Promise<AuthResponse["data"]> {
  const response = await api
    .post("/api/v1/auth/register")
    .send({ email, password: PASSWORD })
    .expect(201);
  return (response.body as AuthResponse).data;
}

beforeEach(resetDatabase);

afterAll(async () => {
  await prisma.$disconnect();
});

describe("POST /api/v1/auth/register", () => {
  it("registers a user, normalizes the email, and returns tokens", async () => {
    const response = await api
      .post("/api/v1/auth/register")
      .send({ email: "User@Example.com", password: PASSWORD })
      .expect(201);

    const body = response.body as AuthResponse;
    expect(body.data.user.email).toBe("user@example.com");
    expect(body.data.user).not.toHaveProperty("passwordHash");
    expect(body.data.tokens.accessToken).toEqual(expect.any(String));
    expect(body.data.tokens.refreshToken).toEqual(expect.any(String));

    const stored = await prisma.user.findUnique({ where: { email: "user@example.com" } });
    expect(stored?.passwordHash).not.toBe(PASSWORD);
  });

  it("rejects a duplicate email", async () => {
    await register("duplicate@example.com");

    const response = await api
      .post("/api/v1/auth/register")
      .send({ email: "duplicate@example.com", password: PASSWORD })
      .expect(409);

    expect((response.body as ErrorResponse).error.code).toBe("CONFLICT");
  });

  it("rejects invalid input with field details", async () => {
    const response = await api
      .post("/api/v1/auth/register")
      .send({ email: "not-an-email", password: "short" })
      .expect(400);

    const body = response.body as ErrorResponse;
    expect(body.error.code).toBe("VALIDATION_ERROR");
    expect(body.error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: "email" }),
        expect.objectContaining({ field: "password" }),
      ]),
    );
  });

  it("rejects invalid JSON", async () => {
    const response = await api
      .post("/api/v1/auth/register")
      .set("Content-Type", "application/json")
      .send("{not json")
      .expect(400);

    expect((response.body as ErrorResponse).error.code).toBe("VALIDATION_ERROR");
  });
});

describe("POST /api/v1/auth/login", () => {
  it("logs in with normalized credentials", async () => {
    await register("Case@Example.com");

    const response = await api
      .post("/api/v1/auth/login")
      .send({ email: "case@example.com", password: PASSWORD })
      .expect(200);

    expect((response.body as AuthResponse).data.tokens.accessToken).toEqual(expect.any(String));
  });

  it("does not reveal whether the email exists", async () => {
    await register("known@example.com");

    const wrongPassword = await api
      .post("/api/v1/auth/login")
      .send({ email: "known@example.com", password: "wrong-password" })
      .expect(401);
    const unknownEmail = await api
      .post("/api/v1/auth/login")
      .send({ email: "nobody@example.com", password: PASSWORD })
      .expect(401);

    const wrongPasswordBody = wrongPassword.body as ErrorResponse;
    const unknownEmailBody = unknownEmail.body as ErrorResponse;

    expect(wrongPasswordBody.error.code).toBe("INVALID_CREDENTIALS");
    expect(unknownEmailBody.error.code).toBe("INVALID_CREDENTIALS");
    expect(unknownEmailBody.error.message).toBe(wrongPasswordBody.error.message);
  });
});

describe("GET /api/v1/auth/me", () => {
  it("returns the current user for a valid access token", async () => {
    const { tokens } = await register();

    const response = await api
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${tokens.accessToken}`)
      .expect(200);

    const body = response.body as { data: { email: string } };
    expect(body.data.email).toBe("user@example.com");
  });

  it("rejects missing or invalid access tokens", async () => {
    await api.get("/api/v1/auth/me").expect(401);
    await api
      .get("/api/v1/auth/me")
      .set("Authorization", "Bearer not-a-token")
      .expect(401);
  });
});

describe("POST /api/v1/auth/refresh", () => {
  it("rotates the refresh token", async () => {
    const { tokens } = await register();

    const response = await api
      .post("/api/v1/auth/refresh")
      .send({ refreshToken: tokens.refreshToken })
      .expect(200);

    const body = response.body as TokensResponse;
    expect(body.data.refreshToken).not.toBe(tokens.refreshToken);
    expect(body.data.accessToken).toEqual(expect.any(String));
  });

  it("revokes the family when a rotated token is reused", async () => {
    const { tokens } = await register();

    const refreshed = await api
      .post("/api/v1/auth/refresh")
      .send({ refreshToken: tokens.refreshToken })
      .expect(200);
    const nextRefreshToken = (refreshed.body as TokensResponse).data.refreshToken;

    await api
      .post("/api/v1/auth/refresh")
      .send({ refreshToken: tokens.refreshToken })
      .expect(401);

    await api
      .post("/api/v1/auth/refresh")
      .send({ refreshToken: nextRefreshToken })
      .expect(401);
  });

  it("rejects an unknown refresh token", async () => {
    await api
      .post("/api/v1/auth/refresh")
      .send({ refreshToken: "x".repeat(64) })
      .expect(401);
  });
});

describe("POST /api/v1/auth/logout", () => {
  it("revokes the session", async () => {
    const { tokens } = await register();

    await api
      .post("/api/v1/auth/logout")
      .send({ refreshToken: tokens.refreshToken })
      .expect(204);

    await api
      .post("/api/v1/auth/refresh")
      .send({ refreshToken: tokens.refreshToken })
      .expect(401);
  });
});

import { randomUUID } from "node:crypto";
import request from "supertest";
import type { Express } from "express";

export interface TestUser {
  id: string;
  email: string;
  accessToken: string;
  refreshToken: string;
}

export function bearer(user: TestUser): string {
  return `Bearer ${user.accessToken}`;
}

export async function registerTestUser(
  app: Express,
  email: string = `user-${randomUUID()}@example.com`,
): Promise<TestUser> {
  const response = await request(app)
    .post("/api/v1/auth/register")
    .send({ email, password: "correct horse battery staple" })
    .expect(201);

  const body = response.body as {
    data: { user: { id: string }; tokens: { accessToken: string; refreshToken: string } };
  };

  return {
    id: body.data.user.id,
    email,
    accessToken: body.data.tokens.accessToken,
    refreshToken: body.data.tokens.refreshToken,
  };
}

export async function createTestPerson(
  app: Express,
  user: TestUser,
  displayName = "Alex",
): Promise<{ id: string; displayName: string }> {
  const response = await request(app)
    .post("/api/v1/people")
    .set("Authorization", bearer(user))
    .send({ displayName })
    .expect(201);

  return (response.body as { data: { id: string; displayName: string } }).data;
}

export async function createTestSelfReflection(
  app: Express,
  user: TestUser,
  overrides: Record<string, unknown> = {},
): Promise<{ id: string; status: string }> {
  const response = await request(app)
    .post(`/api/v1/self-reflections`)
    .set("Authorization", bearer(user))
    .send({
      occurredAt: new Date().toISOString(),
      mood: "low",
      energy: "low",
      whatHappened: "A long day at work left me feeling drained by the evening.",
      howIFelt: "Tired and a bit flat.",
      ...overrides,
    })
    .expect(201);

  return (response.body as { data: { id: string; status: string } }).data;
}

export async function createTestInteraction(
  app: Express,
  user: TestUser,
  personId: string,
  overrides: Record<string, unknown> = {},
): Promise<{ id: string; status: string }> {
  const response = await request(app)
    .post(`/api/v1/people/${personId}/interactions`)
    .set("Authorization", bearer(user))
    .send({
      occurredAt: new Date().toISOString(),
      interactionChannel: "chat",
      initialObservation: "They changed the subject after I shared good news.",
      context: "A short conversation after work.",
      ...overrides,
    })
    .expect(201);

  return (response.body as { data: { id: string; status: string } }).data;
}

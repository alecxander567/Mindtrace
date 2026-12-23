import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import {
  bearer,
  createTestInteraction,
  createTestPerson,
  registerTestUser,
} from "../helpers/auth.js";
import { prisma, resetDatabase } from "../helpers/db.js";

const app = createApp();
const api = request(app);

beforeEach(resetDatabase);

afterAll(async () => {
  await prisma.$disconnect();
});

describe("Account privacy", () => {
  it("exports only the current user's data without secrets", async () => {
    const user = await registerTestUser(app);
    const other = await registerTestUser(app);
    const person = await createTestPerson(app, user);
    const otherPerson = await createTestPerson(app, other, "Other person");
    const interaction = await createTestInteraction(app, user, person.id);

    await api
      .post(`/api/v1/interactions/${interaction.id}/analyze`)
      .set("Authorization", bearer(user))
      .expect(200);

    const response = await api
      .get("/api/v1/account/export")
      .set("Authorization", bearer(user))
      .expect(200);

    const payload = (
      response.body as {
        data: {
          exportedAt: string;
          account: {
            email: string;
            personProfiles: {
              id: string;
              interactions: { reports: unknown[]; observations: unknown[] }[];
            }[];
          };
        };
      }
    ).data;

    expect(payload.exportedAt).toBeTruthy();
    expect(payload.account.email).toBe(user.email);
    expect(payload.account.personProfiles).toHaveLength(1);
    expect(payload.account.personProfiles[0]?.id).toBe(person.id);
    expect(payload.account.personProfiles[0]?.interactions[0]?.reports).toHaveLength(1);
    expect(payload.account.personProfiles[0]?.interactions[0]?.observations.length).toBeGreaterThan(
      0,
    );

    const text = JSON.stringify(payload);
    expect(text).not.toContain(otherPerson.id);
    expect(text).not.toContain("passwordHash");
    expect(text).not.toContain("password_hash");
    expect(text).not.toContain(user.refreshToken);
  });

  it("deletes the account, its records, and its sessions", async () => {
    const user = await registerTestUser(app);
    const person = await createTestPerson(app, user);
    const interaction = await createTestInteraction(app, user, person.id);

    await api
      .post(`/api/v1/interactions/${interaction.id}/analyze`)
      .set("Authorization", bearer(user))
      .expect(200);

    await api
      .delete("/api/v1/account")
      .set("Authorization", bearer(user))
      .expect(204);

    // The access token still verifies cryptographically, but the account is gone.
    await api
      .get("/api/v1/account/export")
      .set("Authorization", bearer(user))
      .expect(401);

    await api
      .post("/api/v1/auth/login")
      .send({ email: user.email, password: "correct horse battery staple" })
      .expect(401);

    expect(await prisma.personProfile.count()).toBe(0);
    expect(await prisma.interaction.count()).toBe(0);
    expect(await prisma.analysisReport.count()).toBe(0);
    expect(await prisma.behaviorObservation.count()).toBe(0);
    expect(await prisma.behaviorPattern.count()).toBe(0);
    expect(await prisma.refreshToken.count()).toBe(0);
  });

  it("requires authentication", async () => {
    await api.get("/api/v1/account/export").expect(401);
    await api.delete("/api/v1/account").expect(401);
  });
});

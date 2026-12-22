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

interface InteractionResponse {
  data: {
    id: string;
    status: string;
    initialObservation: string;
    detailedNarrative?: string | null;
  };
}

interface ListResponse {
  data: { id: string }[];
  meta: { nextCursor: string | null; hasMore: boolean };
}

const app = createApp();
const api = request(app);

const newInteraction = {
  occurredAt: new Date().toISOString(),
  interactionChannel: "chat",
  initialObservation: "They changed the subject after I shared good news.",
};

beforeEach(resetDatabase);

afterAll(async () => {
  await prisma.$disconnect();
});

describe("interactions", () => {
  it("creates, lists with pagination, reads, updates, and deletes", async () => {
    const user = await registerTestUser(app);
    const person = await createTestPerson(app, user);

    const first = await createTestInteraction(app, user, person.id, {
      occurredAt: "2026-12-01T10:00:00.000Z",
    });
    await createTestInteraction(app, user, person.id, {
      occurredAt: "2026-12-02T10:00:00.000Z",
    });
    await createTestInteraction(app, user, person.id, {
      occurredAt: "2026-12-03T10:00:00.000Z",
    });

    const page1 = await api
      .get(`/api/v1/people/${person.id}/interactions?limit=2`)
      .set("Authorization", bearer(user))
      .expect(200);
    const page1Body = page1.body as ListResponse;

    expect(page1Body.data).toHaveLength(2);
    expect(page1Body.meta.hasMore).toBe(true);
    expect(page1Body.meta.nextCursor).toEqual(expect.any(String));
    expect(page1Body.data[0]?.id).not.toBe(first.id);

    const page2 = await api
      .get(
        `/api/v1/people/${person.id}/interactions?limit=2&cursor=${page1Body.meta.nextCursor ?? ""}`,
      )
      .set("Authorization", bearer(user))
      .expect(200);
    expect((page2.body as ListResponse).data).toHaveLength(1);

    const detail = await api
      .get(`/api/v1/interactions/${first.id}`)
      .set("Authorization", bearer(user))
      .expect(200);
    expect((detail.body as InteractionResponse).data.initialObservation).toContain(
      "changed the subject",
    );

    const updated = await api
      .patch(`/api/v1/interactions/${first.id}`)
      .set("Authorization", bearer(user))
      .send({ detailedNarrative: "More detail about the conversation." })
      .expect(200);
    expect((updated.body as InteractionResponse).data.detailedNarrative).toBe(
      "More detail about the conversation.",
    );

    await api
      .delete(`/api/v1/interactions/${first.id}`)
      .set("Authorization", bearer(user))
      .expect(204);
    await api
      .get(`/api/v1/interactions/${first.id}`)
      .set("Authorization", bearer(user))
      .expect(404);
  });

  it("validates input", async () => {
    const user = await registerTestUser(app);
    const person = await createTestPerson(app, user);

    await api
      .post(`/api/v1/people/${person.id}/interactions`)
      .set("Authorization", bearer(user))
      .send({ occurredAt: "not-a-date", interactionChannel: "telepathy", initialObservation: "" })
      .expect(400);
  });

  it("does not allow using another user's person profile", async () => {
    const owner = await registerTestUser(app);
    const other = await registerTestUser(app);
    const person = await createTestPerson(app, owner);

    await api
      .post(`/api/v1/people/${person.id}/interactions`)
      .set("Authorization", bearer(other))
      .send(newInteraction)
      .expect(404);

    await api
      .get(`/api/v1/people/${person.id}/interactions`)
      .set("Authorization", bearer(other))
      .expect(404);
  });

  it("does not expose another user's interaction", async () => {
    const owner = await registerTestUser(app);
    const other = await registerTestUser(app);
    const person = await createTestPerson(app, owner);
    const interaction = await createTestInteraction(app, owner, person.id);

    await api
      .get(`/api/v1/interactions/${interaction.id}`)
      .set("Authorization", bearer(other))
      .expect(404);
    await api
      .patch(`/api/v1/interactions/${interaction.id}`)
      .set("Authorization", bearer(other))
      .send({ status: "analyzed" })
      .expect(404);
    await api
      .delete(`/api/v1/interactions/${interaction.id}`)
      .set("Authorization", bearer(other))
      .expect(404);
  });

  it("cascades when the person profile is deleted", async () => {
    const user = await registerTestUser(app);
    const person = await createTestPerson(app, user);
    const interaction = await createTestInteraction(app, user, person.id);

    await api
      .delete(`/api/v1/people/${person.id}`)
      .set("Authorization", bearer(user))
      .expect(204);

    expect(await prisma.interaction.count({ where: { id: interaction.id } })).toBe(0);
  });
});

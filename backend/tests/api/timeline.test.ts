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

interface TimelineItem {
  id: string;
  occurredAt: string;
  status: string;
  observations: { id: string; category: string }[];
  reports: { id: string; reportVersion: number }[];
}

const app = createApp();
const api = request(app);

beforeEach(resetDatabase);

afterAll(async () => {
  await prisma.$disconnect();
});

describe("Person timeline", () => {
  it("lists interactions chronologically with linked observations and reports", async () => {
    const user = await registerTestUser(app);
    const person = await createTestPerson(app, user);

    const older = await createTestInteraction(app, user, person.id, {
      occurredAt: "2026-01-01T10:00:00.000Z",
      interactionChannel: "chat",
    });
    const newer = await createTestInteraction(app, user, person.id, {
      occurredAt: "2026-02-01T10:00:00.000Z",
      interactionChannel: "call",
    });

    await api
      .post(`/api/v1/interactions/${newer.id}/analyze`)
      .set("Authorization", bearer(user))
      .expect(200);

    const response = await api
      .get(`/api/v1/people/${person.id}/timeline`)
      .set("Authorization", bearer(user))
      .expect(200);

    const items = (response.body as { data: TimelineItem[] }).data;
    expect(items.map((item) => item.id)).toEqual([older.id, newer.id]);
    expect(items[1]?.observations.length).toBeGreaterThan(0);
    expect(items[1]?.reports[0]?.reportVersion).toBe(1);
    expect(items[0]?.observations).toHaveLength(0);
  });

  it("filters by channel, category, status, and date range", async () => {
    const user = await registerTestUser(app);
    const person = await createTestPerson(app, user);

    const chat = await createTestInteraction(app, user, person.id, {
      occurredAt: "2026-01-10T10:00:00.000Z",
      interactionChannel: "chat",
    });
    const call = await createTestInteraction(app, user, person.id, {
      occurredAt: "2026-03-10T10:00:00.000Z",
      interactionChannel: "call",
    });

    await api
      .post(`/api/v1/interactions/${call.id}/analyze`)
      .set("Authorization", bearer(user))
      .expect(200);

    async function ids(query: string): Promise<string[]> {
      const response = await api
        .get(`/api/v1/people/${person.id}/timeline${query}`)
        .set("Authorization", bearer(user))
        .expect(200);
      return (response.body as { data: TimelineItem[] }).data.map((item) => item.id);
    }

    expect(await ids("?channel=chat")).toEqual([chat.id]);
    expect(await ids("?status=analyzed")).toEqual([call.id]);
    expect(await ids("?category=dismissiveness")).toEqual([call.id]);
    expect(
      await ids("?from=2026-02-01T00:00:00.000Z&to=2026-04-01T00:00:00.000Z"),
    ).toEqual([call.id]);
  });

  it("paginates with a cursor", async () => {
    const user = await registerTestUser(app);
    const person = await createTestPerson(app, user);

    for (const day of ["01", "02", "03"]) {
      await createTestInteraction(app, user, person.id, {
        occurredAt: `2026-01-${day}T10:00:00.000Z`,
      });
    }

    const first = await api
      .get(`/api/v1/people/${person.id}/timeline?limit=2`)
      .set("Authorization", bearer(user))
      .expect(200);
    const firstBody = first.body as {
      data: TimelineItem[];
      meta: { nextCursor: string | null; hasMore: boolean };
    };
    expect(firstBody.data).toHaveLength(2);
    expect(firstBody.meta.hasMore).toBe(true);

    const second = await api
      .get(
        `/api/v1/people/${person.id}/timeline?limit=2&cursor=${encodeURIComponent(firstBody.meta.nextCursor ?? "")}`,
      )
      .set("Authorization", bearer(user))
      .expect(200);
    const secondBody = second.body as {
      data: TimelineItem[];
      meta: { hasMore: boolean };
    };
    expect(secondBody.data).toHaveLength(1);
    expect(secondBody.meta.hasMore).toBe(false);
  });

  it("rejects an invalid date range and another user's profile", async () => {
    const user = await registerTestUser(app);
    const person = await createTestPerson(app, user);
    const other = await registerTestUser(app);

    await api
      .get(
        `/api/v1/people/${person.id}/timeline?from=2026-02-01T00:00:00.000Z&to=2026-01-01T00:00:00.000Z`,
      )
      .set("Authorization", bearer(user))
      .expect(400);

    await api
      .get(`/api/v1/people/${person.id}/timeline`)
      .set("Authorization", bearer(other))
      .expect(404);
  });
});

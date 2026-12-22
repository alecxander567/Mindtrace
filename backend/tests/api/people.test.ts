import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { bearer, registerTestUser } from "../helpers/auth.js";
import { prisma, resetDatabase } from "../helpers/db.js";

interface PersonResponse {
  data: {
    id: string;
    displayName: string;
    monitoringStatus: string;
    relationshipType?: string | null;
  };
}

interface ErrorResponse {
  error: { code: string };
}

const app = createApp();
const api = request(app);

beforeEach(resetDatabase);

afterAll(async () => {
  await prisma.$disconnect();
});

describe("person profiles", () => {
  it("creates, lists, reads, updates, archives, and deletes a profile", async () => {
    const user = await registerTestUser(app);

    const created = await api
      .post("/api/v1/people")
      .set("Authorization", bearer(user))
      .send({ displayName: "Alex", relationshipType: "friend", privateNotes: "Met at work" })
      .expect(201);
    const personId = (created.body as PersonResponse).data.id;

    const list = await api
      .get("/api/v1/people")
      .set("Authorization", bearer(user))
      .expect(200);
    expect((list.body as { data: unknown[] }).data).toHaveLength(1);

    const fetched = await api
      .get(`/api/v1/people/${personId}`)
      .set("Authorization", bearer(user))
      .expect(200);
    expect((fetched.body as PersonResponse).data.displayName).toBe("Alex");

    const updated = await api
      .patch(`/api/v1/people/${personId}`)
      .set("Authorization", bearer(user))
      .send({ displayName: "Alexandra" })
      .expect(200);
    expect((updated.body as PersonResponse).data.displayName).toBe("Alexandra");

    const archived = await api
      .patch(`/api/v1/people/${personId}/archive`)
      .set("Authorization", bearer(user))
      .expect(200);
    expect((archived.body as PersonResponse).data.monitoringStatus).toBe("archived");

    await api
      .delete(`/api/v1/people/${personId}`)
      .set("Authorization", bearer(user))
      .expect(204);

    await api
      .get(`/api/v1/people/${personId}`)
      .set("Authorization", bearer(user))
      .expect(404);
  });

  it("requires authentication", async () => {
    await api.get("/api/v1/people").expect(401);
    await api.post("/api/v1/people").send({ displayName: "Alex" }).expect(401);
  });

  it("validates input", async () => {
    const user = await registerTestUser(app);

    const response = await api
      .post("/api/v1/people")
      .set("Authorization", bearer(user))
      .send({ displayName: "" })
      .expect(400);

    expect((response.body as ErrorResponse).error.code).toBe("VALIDATION_ERROR");
  });

  it("does not expose another user's profile", async () => {
    const owner = await registerTestUser(app);
    const other = await registerTestUser(app);
    const person = await request(app)
      .post("/api/v1/people")
      .set("Authorization", bearer(owner))
      .send({ displayName: "Private person" })
      .expect(201)
      .then((response) => (response.body as PersonResponse).data);

    await api
      .get(`/api/v1/people/${person.id}`)
      .set("Authorization", bearer(other))
      .expect(404);
    await api
      .patch(`/api/v1/people/${person.id}`)
      .set("Authorization", bearer(other))
      .send({ displayName: "Changed" })
      .expect(404);
    await api
      .delete(`/api/v1/people/${person.id}`)
      .set("Authorization", bearer(other))
      .expect(404);
  });
});

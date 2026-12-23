import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import {
  bearer,
  createTestInteraction,
  createTestPerson,
  registerTestUser,
  type TestUser,
} from "../helpers/auth.js";
import { prisma, resetDatabase } from "../helpers/db.js";

interface Observation {
  id: string;
  interactionId: string;
  category: string;
  description: string;
  polarity: string;
  sourceType: string;
}

const app = createApp();
const api = request(app);

beforeEach(resetDatabase);

afterAll(async () => {
  await prisma.$disconnect();
});

async function setup() {
  const user = await registerTestUser(app);
  const person = await createTestPerson(app, user);
  const interaction = await createTestInteraction(app, user, person.id);
  return { user, person, interaction };
}

async function analyze(user: TestUser, interactionId: string) {
  await api
    .post(`/api/v1/interactions/${interactionId}/analyze`)
    .set("Authorization", bearer(user))
    .expect(200);
  const response = await api
    .get(`/api/v1/interactions/${interactionId}/observations`)
    .set("Authorization", bearer(user))
    .expect(200);
  return (response.body as { data: Observation[] }).data;
}

describe("Behavior observations", () => {
  it("confirms, corrects, adds, filters, and deletes observations", async () => {
    const { user, person, interaction } = await setup();
    const extracted = await analyze(user, interaction.id);
    expect(extracted).toHaveLength(2);
    expect(extracted.every((obs) => obs.sourceType === "ai_extracted")).toBe(true);

    const confirmed = await api
      .patch(`/api/v1/observations/${extracted[0]!.id}`)
      .set("Authorization", bearer(user))
      .send({ confirm: true })
      .expect(200);
    expect((confirmed.body as { data: Observation }).data.sourceType).toBe("user_confirmed");

    const corrected = await api
      .patch(`/api/v1/observations/${extracted[1]!.id}`)
      .set("Authorization", bearer(user))
      .send({
        description: "They replied to each message during the conversation.",
        category: "responsiveness",
        polarity: "positive",
      })
      .expect(200);
    const correctedBody = (corrected.body as { data: Observation }).data;
    expect(correctedBody.sourceType).toBe("user_confirmed");
    expect(correctedBody.category).toBe("responsiveness");

    const manual = await api
      .post(`/api/v1/people/${person.id}/observations`)
      .set("Authorization", bearer(user))
      .send({
        interactionId: interaction.id,
        category: "support",
        description: "They offered to help with the task.",
        polarity: "positive",
      })
      .expect(201);
    const manualBody = (manual.body as { data: Observation }).data;
    expect(manualBody.sourceType).toBe("user_entered");

    const listed = await api
      .get(`/api/v1/people/${person.id}/observations`)
      .set("Authorization", bearer(user))
      .expect(200);
    expect((listed.body as { data: Observation[] }).data).toHaveLength(3);

    const filtered = await api
      .get(`/api/v1/people/${person.id}/observations?category=support`)
      .set("Authorization", bearer(user))
      .expect(200);
    expect((filtered.body as { data: Observation[] }).data).toHaveLength(1);

    await api
      .delete(`/api/v1/observations/${manualBody.id}`)
      .set("Authorization", bearer(user))
      .expect(204);

    const afterDelete = await api
      .get(`/api/v1/people/${person.id}/observations`)
      .set("Authorization", bearer(user))
      .expect(200);
    expect((afterDelete.body as { data: Observation[] }).data).toHaveLength(2);
  });

  it("replaces unreviewed AI observations on reanalysis but keeps reviewed ones", async () => {
    const { user, interaction } = await setup();
    const extracted = await analyze(user, interaction.id);

    await api
      .patch(`/api/v1/observations/${extracted[0]!.id}`)
      .set("Authorization", bearer(user))
      .send({ confirm: true })
      .expect(200);

    await api
      .post(`/api/v1/interactions/${interaction.id}/reanalyze`)
      .set("Authorization", bearer(user))
      .expect(200);

    const rows = await prisma.behaviorObservation.findMany({
      where: { interactionId: interaction.id },
    });
    expect(rows.filter((row) => row.sourceType === "ai_extracted")).toHaveLength(2);
    expect(rows.filter((row) => row.sourceType === "user_confirmed")).toHaveLength(1);
  });

  it("enforces ownership and interaction/person consistency", async () => {
    const { user, person, interaction } = await setup();
    const extracted = await analyze(user, interaction.id);
    const other = await registerTestUser(app);
    const otherPerson = await createTestPerson(app, other);
    const otherInteraction = await createTestInteraction(app, other, otherPerson.id);

    await api
      .patch(`/api/v1/observations/${extracted[0]!.id}`)
      .set("Authorization", bearer(other))
      .send({ confirm: true })
      .expect(404);
    await api
      .delete(`/api/v1/observations/${extracted[0]!.id}`)
      .set("Authorization", bearer(other))
      .expect(404);
    await api
      .get(`/api/v1/people/${person.id}/observations`)
      .set("Authorization", bearer(other))
      .expect(404);

    // The interaction must belong to the person in the URL.
    await api
      .post(`/api/v1/people/${person.id}/observations`)
      .set("Authorization", bearer(user))
      .send({
        interactionId: otherInteraction.id,
        category: "other",
        description: "An interaction that belongs to someone else.",
        polarity: "neutral",
      })
      .expect(404);
  });
});

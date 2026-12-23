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

interface Pattern {
  category: string;
  summary: string;
  frequencyLabel: string;
  occurrenceCount: number;
  relevantInteractionCount: number;
  occurrences: {
    behaviorObservation: {
      id: string;
      polarity: string;
      interaction: { interactionChannel: string };
    };
  }[];
}

const app = createApp();
const api = request(app);

beforeEach(resetDatabase);

afterAll(async () => {
  await prisma.$disconnect();
});

async function addObservation(
  user: TestUser,
  personId: string,
  interactionId: string,
  input: { category: string; description: string; polarity: string },
): Promise<string> {
  const response = await api
    .post(`/api/v1/people/${personId}/observations`)
    .set("Authorization", bearer(user))
    .send({ interactionId, ...input })
    .expect(201);
  return (response.body as { data: { id: string } }).data.id;
}

describe("Behavior patterns", () => {
  it("calculates counts, context, and frequency from source observations", async () => {
    const user = await registerTestUser(app);
    const person = await createTestPerson(app, user);

    const interactions = [];
    for (const channel of ["chat", "call", "in_person", "group"]) {
      interactions.push(
        await createTestInteraction(app, user, person.id, { interactionChannel: channel }),
      );
    }
    // One more recorded interaction with no observations: the denominator.
    await createTestInteraction(app, user, person.id);

    const observationIds = [];
    for (const [index, interaction] of interactions.entries()) {
      observationIds.push(
        await addObservation(user, person.id, interaction.id, {
          category: "criticism",
          description: `They made a critical remark about the plan (${index + 1}).`,
          polarity: index === 3 ? "positive" : "concerning",
        }),
      );
    }

    const response = await api
      .get(`/api/v1/people/${person.id}/patterns`)
      .set("Authorization", bearer(user))
      .expect(200);
    const patterns = (response.body as { data: Pattern[] }).data;

    expect(patterns).toHaveLength(1);
    const pattern = patterns[0]!;
    expect(pattern.category).toBe("criticism");
    expect(pattern.occurrenceCount).toBe(4);
    expect(pattern.relevantInteractionCount).toBe(5);
    expect(pattern.frequencyLabel).toBe("recurring_across_contexts");
    expect(pattern.occurrences).toHaveLength(4);
    expect(
      pattern.occurrences.filter((o) => o.behaviorObservation.polarity === "positive"),
    ).toHaveLength(1);
    expect(pattern.summary).toContain("4 of 5");
    expect(pattern.summary).toContain("different");

    // Deleting a source observation recalculates the cached summary.
    await api
      .delete(`/api/v1/observations/${observationIds[0]!}`)
      .set("Authorization", bearer(user))
      .expect(204);

    const recalculated = await api
      .get(`/api/v1/people/${person.id}/patterns`)
      .set("Authorization", bearer(user))
      .expect(200);
    const updated = (recalculated.body as { data: Pattern[] }).data[0]!;
    expect(updated.occurrenceCount).toBe(3);
    expect(updated.occurrences).toHaveLength(3);
  });

  it("labels a single occurrence as isolated and keeps the small denominator visible", async () => {
    const user = await registerTestUser(app);
    const person = await createTestPerson(app, user);
    const first = await createTestInteraction(app, user, person.id);
    await createTestInteraction(app, user, person.id);

    await addObservation(user, person.id, first.id, {
      category: "support",
      description: "They checked in when things were difficult.",
      polarity: "positive",
    });

    const response = await api
      .get(`/api/v1/people/${person.id}/patterns`)
      .set("Authorization", bearer(user))
      .expect(200);
    const pattern = (response.body as { data: Pattern[] }).data[0]!;

    expect(pattern.frequencyLabel).toBe("isolated");
    expect(pattern.occurrenceCount).toBe(1);
    expect(pattern.relevantInteractionCount).toBe(2);
    expect(pattern.summary).toContain("1 of 2");
  });

  it("does not expose another user's patterns", async () => {
    const user = await registerTestUser(app);
    const person = await createTestPerson(app, user);
    const other = await registerTestUser(app);

    await api
      .get(`/api/v1/people/${person.id}/patterns`)
      .set("Authorization", bearer(other))
      .expect(404);
  });
});

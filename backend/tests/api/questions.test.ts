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

interface Question {
  id: string;
  questionText: string;
  questionType: string;
  optionsJson: string[] | null;
  displayOrder: number;
  answer: { answerText: string } | null;
}

interface QuestionListResponse {
  data: Question[];
}

const app = createApp();
const api = request(app);

beforeEach(resetDatabase);

afterAll(async () => {
  await prisma.$disconnect();
});

async function setupInteraction() {
  const user = await registerTestUser(app);
  const person = await createTestPerson(app, user);
  const interaction = await createTestInteraction(app, user, person.id);
  return { user, person, interaction };
}

describe("AI follow-up questions", () => {
  it("generates questions, saves answers, and appends follow-ups", async () => {
    const { user, interaction } = await setupInteraction();

    const generated = await api
      .post(`/api/v1/interactions/${interaction.id}/questions/generate`)
      .set("Authorization", bearer(user))
      .expect(200);
    const questions = (generated.body as QuestionListResponse).data;

    expect(questions).toHaveLength(3);
    expect(questions[0]?.questionType).toBe("choice");
    expect(questions[0]?.optionsJson).toEqual(["Yes", "No", "Unsure", "Not applicable"]);

    const detail = await api
      .get(`/api/v1/interactions/${interaction.id}`)
      .set("Authorization", bearer(user))
      .expect(200);
    expect((detail.body as { data: { status: string } }).data.status).toBe("pending");

    const answers = questions.slice(0, 2).map((question) => ({
      questionId: question.id,
      answerText: "Yes",
    }));
    const saved = await api
      .put(`/api/v1/interactions/${interaction.id}/answers`)
      .set("Authorization", bearer(user))
      .send({ answers })
      .expect(200);
    expect(
      (saved.body as QuestionListResponse).data.filter((question) => question.answer),
    ).toHaveLength(2);

    const followed = await api
      .post(`/api/v1/interactions/${interaction.id}/questions/follow-up`)
      .set("Authorization", bearer(user))
      .expect(200);
    expect((followed.body as QuestionListResponse).data).toHaveLength(6);
  });

  it("replaces the previous set when regenerating", async () => {
    const { user, interaction } = await setupInteraction();

    const first = await api
      .post(`/api/v1/interactions/${interaction.id}/questions/generate`)
      .set("Authorization", bearer(user))
      .expect(200);
    const firstIds = (first.body as QuestionListResponse).data.map((question) => question.id);

    await api
      .post(`/api/v1/interactions/${interaction.id}/questions/generate`)
      .set("Authorization", bearer(user))
      .expect(200);

    const listed = await api
      .get(`/api/v1/interactions/${interaction.id}/questions`)
      .set("Authorization", bearer(user))
      .expect(200);
    const listedQuestions = (listed.body as QuestionListResponse).data;

    expect(listedQuestions).toHaveLength(3);
    expect(listedQuestions.some((question) => firstIds.includes(question.id))).toBe(false);
  });

  it("rejects answers for questions from another interaction", async () => {
    const { user, person, interaction } = await setupInteraction();
    const otherInteraction = await createTestInteraction(app, user, person.id);

    const generated = await api
      .post(`/api/v1/interactions/${interaction.id}/questions/generate`)
      .set("Authorization", bearer(user))
      .expect(200);
    const questionId = (generated.body as QuestionListResponse).data[0]?.id;

    await api
      .put(`/api/v1/interactions/${otherInteraction.id}/answers`)
      .set("Authorization", bearer(user))
      .send({ answers: [{ questionId, answerText: "Yes" }] })
      .expect(422);
  });

  it("does not expose another user's questions", async () => {
    const { interaction } = await setupInteraction();
    const other = await registerTestUser(app);

    await api
      .get(`/api/v1/interactions/${interaction.id}/questions`)
      .set("Authorization", bearer(other))
      .expect(404);
    await api
      .post(`/api/v1/interactions/${interaction.id}/questions/generate`)
      .set("Authorization", bearer(other))
      .expect(404);
    await api
      .put(`/api/v1/interactions/${interaction.id}/answers`)
      .set("Authorization", bearer(other))
      .send({ answers: [] })
      .expect(400);
  });
});

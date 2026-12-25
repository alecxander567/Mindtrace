import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import {
  bearer,
  createTestSelfReflection,
  registerTestUser,
} from "../helpers/auth.js";
import { prisma, resetDatabase } from "../helpers/db.js";

interface ReflectionResponse {
  data: {
    id: string;
    mood: string | null;
    energy: string | null;
    whatHappened: string;
    howIFelt: string | null;
    status: string;
    questions?: { id: string; answer: { answerText: string } | null }[];
  };
}

interface ListResponse {
  data: ReflectionResponse["data"][];
  meta: { nextCursor: string | null; hasMore: boolean };
}

interface QuestionsResponse {
  data: { id: string; questionText: string; answer: unknown }[];
}

interface ReportResponse {
  data: {
    report: {
      id: string;
      selfReflectionId: string;
      reportVersion: number;
      modelProvider: string;
      isCurrent: boolean;
      isStale: boolean;
      promptVersion: string;
      content: {
        summary: string;
        reported_feelings: { description: string; valence: string }[];
        possible_explanations: { explanation: string }[];
        possible_emotions: {
          emotion: string;
          evidence_strength: string;
          evidence_for: string[];
          evidence_against: string[];
        }[];
        alternative_explanations: string[];
        missing_context: string[];
        supportive_next_steps: string[];
        limitations: string[];
      };
      facts: {
        mood: string | null;
        energy: string | null;
        questionCount: number;
        answeredQuestionCount: number;
        narrativeIncluded: boolean;
        feelingIncluded: boolean;
      };
    };
    needsMoreContext: boolean;
  };
}

const app = createApp();
const api = request(app);

beforeEach(resetDatabase);

afterAll(async () => {
  await prisma.$disconnect();
});

describe("Self-reflections", () => {
  it("creates, lists, gets, updates, and deletes an entry", async () => {
    const user = await registerTestUser(app);
    const reflection = await createTestSelfReflection(app, user);

    const created = await api
      .get(`/api/v1/self-reflections/${reflection.id}`)
      .set("Authorization", bearer(user))
      .expect(200);
    const createdBody = (created.body as ReflectionResponse).data;
    expect(createdBody.mood).toBe("low");
    expect(createdBody.energy).toBe("low");
    expect(createdBody.status).toBe("draft");
    expect(createdBody.questions).toEqual([]);

    const list = await api
      .get(`/api/v1/self-reflections`)
      .set("Authorization", bearer(user))
      .expect(200);
    const listBody = list.body as ListResponse;
    expect(listBody.data).toHaveLength(1);
    expect(listBody.data[0]?.id).toBe(reflection.id);

    const updated = await api
      .patch(`/api/v1/self-reflections/${reflection.id}`)
      .set("Authorization", bearer(user))
      .send({ mood: "neutral", howIFelt: "Calmer after a walk." })
      .expect(200);
    expect((updated.body as ReflectionResponse).data.mood).toBe("neutral");

    // Mood can be cleared back to null.
    const cleared = await api
      .patch(`/api/v1/self-reflections/${reflection.id}`)
      .set("Authorization", bearer(user))
      .send({ mood: null })
      .expect(200);
    expect((cleared.body as ReflectionResponse).data.mood).toBeNull();

    await api
      .delete(`/api/v1/self-reflections/${reflection.id}`)
      .set("Authorization", bearer(user))
      .expect(204);

    await api
      .get(`/api/v1/self-reflections/${reflection.id}`)
      .set("Authorization", bearer(user))
      .expect(404);
  });

  it("validates input and requires authentication", async () => {
    const user = await registerTestUser(app);

    await api
      .post(`/api/v1/self-reflections`)
      .set("Authorization", bearer(user))
      .send({ occurredAt: new Date().toISOString(), mood: "ecstatic" })
      .expect(400);

    await api.post(`/api/v1/self-reflections`).send({
      occurredAt: new Date().toISOString(),
      whatHappened: "Something happened today.",
    }).expect(401);
  });

  it("keeps entries private to their owner", async () => {
    const user = await registerTestUser(app);
    const other = await registerTestUser(app);
    const reflection = await createTestSelfReflection(app, user);

    await api
      .get(`/api/v1/self-reflections/${reflection.id}`)
      .set("Authorization", bearer(other))
      .expect(404);
    await api
      .patch(`/api/v1/self-reflections/${reflection.id}`)
      .set("Authorization", bearer(other))
      .send({ mood: "great" })
      .expect(404);
    await api
      .delete(`/api/v1/self-reflections/${reflection.id}`)
      .set("Authorization", bearer(other))
      .expect(404);
    await api
      .get(`/api/v1/self-reflections/${reflection.id}/questions`)
      .set("Authorization", bearer(other))
      .expect(404);
    await api
      .post(`/api/v1/self-reflections/${reflection.id}/analyze`)
      .set("Authorization", bearer(other))
      .expect(404);

    const otherList = await api
      .get(`/api/v1/self-reflections`)
      .set("Authorization", bearer(other))
      .expect(200);
    expect((otherList.body as ListResponse).data).toHaveLength(0);
  });

  it("generates self-focused questions, saves answers, and appends follow-ups", async () => {
    const user = await registerTestUser(app);
    const reflection = await createTestSelfReflection(app, user);

    const generated = await api
      .post(`/api/v1/self-reflections/${reflection.id}/questions/generate`)
      .set("Authorization", bearer(user))
      .expect(200);
    const questions = (generated.body as QuestionsResponse).data;
    expect(questions.length).toBeGreaterThan(0);
    expect(questions[0]?.questionText).toMatch(/you feel/i);

    const answers = questions.slice(0, 2).map((question) => ({
      questionId: question.id,
      answerText: "I had slept badly the night before.",
    }));
    const saved = await api
      .put(`/api/v1/self-reflections/${reflection.id}/answers`)
      .set("Authorization", bearer(user))
      .send({ answers })
      .expect(200);
    expect((saved.body as QuestionsResponse).data[0]?.answer).toBeTruthy();

    const followed = await api
      .post(`/api/v1/self-reflections/${reflection.id}/questions/follow-up`)
      .set("Authorization", bearer(user))
      .expect(200);
    expect((followed.body as QuestionsResponse).data.length).toBeGreaterThan(
      questions.length,
    );

    // An answer cannot be saved against another reflection's question.
    const otherReflection = await createTestSelfReflection(app, user);
    await api
      .put(`/api/v1/self-reflections/${otherReflection.id}/answers`)
      .set("Authorization", bearer(user))
      .send({ answers: [answers[0]] })
      .expect(422);
  });

  it("generates a validated self-reflection report with deterministic facts", async () => {
    const user = await registerTestUser(app);
    const reflection = await createTestSelfReflection(app, user, {
      detailedNarrative: "Work ran long, then the commute home took an hour.",
    });

    await api
      .post(`/api/v1/self-reflections/${reflection.id}/questions/generate`)
      .set("Authorization", bearer(user))
      .expect(200);

    const analyzed = await api
      .post(`/api/v1/self-reflections/${reflection.id}/analyze`)
      .set("Authorization", bearer(user))
      .expect(200);
    const body = analyzed.body as ReportResponse;
    expect(body.data.report.reportVersion).toBe(1);
    expect(body.data.report.isCurrent).toBe(true);
    expect(body.data.report.isStale).toBe(false);
    expect(body.data.report.modelProvider).toBe("mock");
    expect(body.data.report.promptVersion).toBe("self-reflection-v2");
    expect(body.data.report.content.summary).toMatch(/^You\b/);
    expect(body.data.report.content.reported_feelings.length).toBeGreaterThan(0);
    expect(body.data.report.content.possible_explanations.length).toBeGreaterThan(0);
    expect(body.data.report.content.possible_emotions.length).toBeGreaterThan(0);
    expect(body.data.report.content.possible_emotions[0]?.emotion).toMatch(
      /^You may have felt\b/,
    );
    expect(body.data.report.content.possible_emotions[0]?.evidence_for.length).toBeGreaterThan(0);
    expect(body.data.report.content.alternative_explanations.length).toBeGreaterThan(0);
    expect(body.data.report.content.limitations.length).toBeGreaterThan(0);
    expect(body.data.report.facts.mood).toBe("low");
    expect(body.data.report.facts.energy).toBe("low");
    expect(body.data.report.facts.questionCount).toBeGreaterThan(0);
    expect(body.data.report.facts.narrativeIncluded).toBe(true);
    expect(body.data.report.facts.feelingIncluded).toBe(true);
    expect(body.data.needsMoreContext).toBe(true);

    const detail = await api
      .get(`/api/v1/self-reflections/${reflection.id}`)
      .set("Authorization", bearer(user))
      .expect(200);
    expect((detail.body as ReflectionResponse).data.status).toBe("analyzed");
  });

  it("keeps exactly one current report, increments versions, and marks stale edits", async () => {
    const user = await registerTestUser(app);
    const reflection = await createTestSelfReflection(app, user);

    await api
      .get(`/api/v1/self-reflections/${reflection.id}/report`)
      .set("Authorization", bearer(user))
      .expect(404);

    await api
      .post(`/api/v1/self-reflections/${reflection.id}/analyze`)
      .set("Authorization", bearer(user))
      .expect(200);

    const second = await api
      .post(`/api/v1/self-reflections/${reflection.id}/reanalyze`)
      .set("Authorization", bearer(user))
      .expect(200);
    expect((second.body as ReportResponse).data.report.reportVersion).toBe(2);

    const rows = await prisma.selfReflectionReport.findMany({
      where: { selfReflectionId: reflection.id },
    });
    expect(rows).toHaveLength(2);
    expect(rows.filter((row) => row.isCurrent)).toHaveLength(1);

    await api
      .patch(`/api/v1/self-reflections/${reflection.id}`)
      .set("Authorization", bearer(user))
      .send({ howIFelt: "Mostly tired, but relieved the day was over." })
      .expect(200);

    const report = await api
      .get(`/api/v1/self-reflections/${reflection.id}/report`)
      .set("Authorization", bearer(user))
      .expect(200);
    expect(
      (report.body as { data: ReportResponse["data"]["report"] }).data.isStale,
    ).toBe(true);
  });

  it("marks a report stale when it was generated with an older prompt version", async () => {
    const user = await registerTestUser(app);
    const reflection = await createTestSelfReflection(app, user);

    await api
      .post(`/api/v1/self-reflections/${reflection.id}/analyze`)
      .set("Authorization", bearer(user))
      .expect(200);

    await prisma.selfReflectionReport.updateMany({
      where: { selfReflectionId: reflection.id },
      data: { promptVersion: "self-reflection-v1" },
    });

    const report = await api
      .get(`/api/v1/self-reflections/${reflection.id}/report`)
      .set("Authorization", bearer(user))
      .expect(200);
    expect(
      (report.body as { data: ReportResponse["data"]["report"] }).data.isStale,
    ).toBe(true);
  });

  it("cascades deletes to questions, answers, and reports", async () => {
    const user = await registerTestUser(app);
    const reflection = await createTestSelfReflection(app, user);

    const generated = await api
      .post(`/api/v1/self-reflections/${reflection.id}/questions/generate`)
      .set("Authorization", bearer(user))
      .expect(200);
    const questionId = (generated.body as QuestionsResponse).data[0]?.id;
    await api
      .put(`/api/v1/self-reflections/${reflection.id}/answers`)
      .set("Authorization", bearer(user))
      .send({ answers: [{ questionId, answerText: "Yes, very badly." }] })
      .expect(200);
    await api
      .post(`/api/v1/self-reflections/${reflection.id}/analyze`)
      .set("Authorization", bearer(user))
      .expect(200);

    await api
      .delete(`/api/v1/self-reflections/${reflection.id}`)
      .set("Authorization", bearer(user))
      .expect(204);

    expect(
      await prisma.selfReflectionQuestion.count({
        where: { selfReflectionId: reflection.id },
      }),
    ).toBe(0);
    expect(
      await prisma.selfReflectionReport.count({
        where: { selfReflectionId: reflection.id },
      }),
    ).toBe(0);
  });
});

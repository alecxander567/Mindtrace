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

interface ReportResponse {
  data: {
    report: {
      id: string;
      interactionId: string;
      reportVersion: number;
      modelProvider: string;
      isCurrent: boolean;
      isStale: boolean;
      content: {
        summary: string;
        observations: { description: string; category: string; polarity: string }[];
        alternative_explanations: string[];
        missing_context: string[];
        possible_readings: { reading: string; kind: string; evidence_strength: string }[];
        limitations: string[];
      };
      facts: {
        questionCount: number;
        answeredQuestionCount: number;
        observationCount: number;
        reviewedObservationCount: number;
        narrativeIncluded: boolean;
      };
      evidence: { id: string; description: string; category: string }[];
    };
    needsMoreContext: boolean;
  };
}

interface ReportDetailResponse {
  data: {
    reportVersion: number;
    isStale: boolean;
    content: { summary: string };
  };
}

interface InteractionDetailResponse {
  data: {
    status: string;
    observations: { id: string; sourceType: string }[];
  };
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

describe("Interaction analysis", () => {
  it("generates a validated report and extracts behavior observations", async () => {
    const { user, interaction } = await setup();

    const response = await api
      .post(`/api/v1/interactions/${interaction.id}/analyze`)
      .set("Authorization", bearer(user))
      .expect(200);

    const body = response.body as ReportResponse;
    expect(body.data.report.reportVersion).toBe(1);
    expect(body.data.report.isCurrent).toBe(true);
    expect(body.data.report.isStale).toBe(false);
    expect(body.data.report.modelProvider).toBe("mock");
    expect(body.data.report.content.summary.length).toBeGreaterThan(10);
    expect(body.data.report.content.summary).toMatch(/^They\b/);
    expect(body.data.report.content.observations.length).toBeGreaterThan(0);
    expect(body.data.report.content.alternative_explanations.length).toBeGreaterThan(0);
    expect(body.data.report.content.possible_readings.length).toBeGreaterThan(0);
    expect(body.data.report.content.limitations.length).toBeGreaterThan(0);
    expect(body.data.report.facts.observationCount).toBe(2);
    expect(body.data.report.facts.reviewedObservationCount).toBe(2);
    expect(body.data.report.facts.narrativeIncluded).toBe(false);
    expect(body.data.report.evidence.length).toBe(2);
    expect(body.data.report.evidence[0]?.id).toBeTruthy();
    expect(body.data.needsMoreContext).toBe(true);

    const detail = await api
      .get(`/api/v1/interactions/${interaction.id}`)
      .set("Authorization", bearer(user))
      .expect(200);
    const detailBody = detail.body as InteractionDetailResponse;
    expect(detailBody.data.status).toBe("analyzed");
    expect(detailBody.data.observations.length).toBeGreaterThan(0);
    expect(detailBody.data.observations.every((obs) => obs.sourceType === "ai_extracted")).toBe(
      true,
    );
  });

  it("keeps exactly one current report and increments the version", async () => {
    const { user, interaction } = await setup();

    await api
      .post(`/api/v1/interactions/${interaction.id}/analyze`)
      .set("Authorization", bearer(user))
      .expect(200);

    const second = await api
      .post(`/api/v1/interactions/${interaction.id}/reanalyze`)
      .set("Authorization", bearer(user))
      .expect(200);
    expect((second.body as ReportResponse).data.report.reportVersion).toBe(2);

    const current = await api
      .get(`/api/v1/interactions/${interaction.id}/report`)
      .set("Authorization", bearer(user))
      .expect(200);
    expect((current.body as ReportDetailResponse).data.reportVersion).toBe(2);

    const rows = await prisma.analysisReport.findMany({
      where: { interactionId: interaction.id },
    });
    expect(rows).toHaveLength(2);
    expect(rows.filter((row) => row.isCurrent)).toHaveLength(1);
  });

  it("marks a report stale after the interaction changes", async () => {
    const { user, interaction } = await setup();

    await api
      .post(`/api/v1/interactions/${interaction.id}/analyze`)
      .set("Authorization", bearer(user))
      .expect(200);

    await api
      .patch(`/api/v1/interactions/${interaction.id}`)
      .set("Authorization", bearer(user))
      .send({ detailedNarrative: "A longer account of the same conversation." })
      .expect(200);

    const report = await api
      .get(`/api/v1/interactions/${interaction.id}/report`)
      .set("Authorization", bearer(user))
      .expect(200);
    expect((report.body as ReportDetailResponse).data.isStale).toBe(true);
  });

  it("marks a report stale when it was generated with an older prompt version", async () => {
    const { user, interaction } = await setup();

    await api
      .post(`/api/v1/interactions/${interaction.id}/analyze`)
      .set("Authorization", bearer(user))
      .expect(200);

    await prisma.analysisReport.updateMany({
      where: { interactionId: interaction.id },
      data: { promptVersion: "analysis-v0" },
    });

    const report = await api
      .get(`/api/v1/interactions/${interaction.id}/report`)
      .set("Authorization", bearer(user))
      .expect(200);
    expect((report.body as ReportDetailResponse).data.isStale).toBe(true);
  });

  it("marks a report stale after an observation changes", async () => {
    const { user, interaction } = await setup();

    await api
      .post(`/api/v1/interactions/${interaction.id}/analyze`)
      .set("Authorization", bearer(user))
      .expect(200);

    const detail = await api
      .get(`/api/v1/interactions/${interaction.id}`)
      .set("Authorization", bearer(user))
      .expect(200);
    const observationId = (
      detail.body as { data: { observations: { id: string }[] } }
    ).data.observations[0]?.id;

    await api
      .patch(`/api/v1/observations/${observationId}`)
      .set("Authorization", bearer(user))
      .send({ confirm: true })
      .expect(200);

    const report = await api
      .get(`/api/v1/interactions/${interaction.id}/report`)
      .set("Authorization", bearer(user))
      .expect(200);
    expect((report.body as ReportDetailResponse).data.isStale).toBe(true);
  });

  it("returns 404 before a report exists and for another user", async () => {
    const { user, interaction } = await setup();
    const other = await registerTestUser(app);

    await api
      .get(`/api/v1/interactions/${interaction.id}/report`)
      .set("Authorization", bearer(user))
      .expect(404);

    await api
      .post(`/api/v1/interactions/${interaction.id}/analyze`)
      .set("Authorization", bearer(user))
      .expect(200);

    await api
      .get(`/api/v1/interactions/${interaction.id}/report`)
      .set("Authorization", bearer(other))
      .expect(404);
    await api
      .post(`/api/v1/interactions/${interaction.id}/reanalyze`)
      .set("Authorization", bearer(other))
      .expect(404);
  });
});

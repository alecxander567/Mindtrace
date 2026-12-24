import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";

describe("GET /api/v1/health", () => {
  it("returns ok", async () => {
    const response = await request(createApp()).get("/api/v1/health").expect(200);
    const body = response.body as { data: { status: string; timestamp: string } };

    expect(body.data.status).toBe("ok");
    expect(body.data.timestamp).toEqual(expect.any(String));
  });

  it("reports database readiness", async () => {
    const response = await request(createApp()).get("/api/v1/health/ready").expect(200);
    const body = response.body as {
      data: { status: string; database: string; timestamp: string };
    };

    expect(body.data.status).toBe("ok");
    expect(body.data.database).toBe("connected");
    expect(body.data.timestamp).toEqual(expect.any(String));
  });

  it("returns the standard error envelope for unknown routes", async () => {
    const response = await request(createApp()).get("/api/v1/unknown").expect(404);
    const body = response.body as { error: { code: string; message: string } };

    expect(body.error.code).toBe("NOT_FOUND");
    expect(body.error.message).toEqual(expect.any(String));
  });
});

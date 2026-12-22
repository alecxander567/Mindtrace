import { afterEach, describe, expect, it, vi } from "vitest";
import { openRouterProvider } from "../../src/ai/providers/openrouter.provider.js";

const input = {
  observation: "They changed the subject after I shared good news.",
  channel: "chat",
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("openRouterProvider", () => {
  it("maps a 429 response to a rate limit error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 429 })),
    );

    await expect(openRouterProvider.generateQuestions(input)).rejects.toMatchObject({
      status: 429,
      code: "RATE_LIMITED",
    });
  });

  it("maps a 401 response to a configuration error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 401 })),
    );

    await expect(openRouterProvider.generateQuestions(input)).rejects.toMatchObject({
      status: 503,
      code: "SERVICE_UNAVAILABLE",
    });
  });

  it("parses a successful JSON completion", async () => {
    const body = {
      choices: [{ message: { content: '{"questions":[]}' } }],
    };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify(body), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );

    await expect(openRouterProvider.generateQuestions(input)).resolves.toEqual({
      questions: [],
    });
  });

  it("rejects non-JSON completion content", async () => {
    const body = { choices: [{ message: { content: "not json" } }] };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify(body), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );

    await expect(openRouterProvider.generateQuestions(input)).rejects.toMatchObject({
      code: "AI_OUTPUT_INVALID",
    });
  });
});

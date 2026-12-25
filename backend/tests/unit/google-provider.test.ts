import { afterEach, describe, expect, it, vi } from "vitest";
import { googleProvider } from "../../src/ai/providers/google.provider.js";

const input = {
  observation: "They changed the subject after I shared good news.",
  channel: "chat",
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("googleProvider", () => {
  it("maps a 429 response to a rate limit error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 429 })),
    );

    await expect(googleProvider.generateQuestions(input)).rejects.toMatchObject({
      status: 429,
      code: "RATE_LIMITED",
    });
  });

  it("maps a 401 response to a configuration error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 401 })),
    );

    await expect(googleProvider.generateQuestions(input)).rejects.toMatchObject({
      status: 503,
      code: "SERVICE_UNAVAILABLE",
    });
  });

  it("parses a successful JSON completion", async () => {
    const body = {
      candidates: [{ content: { parts: [{ text: '{"questions":[]}' }] } }],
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

    await expect(googleProvider.generateQuestions(input)).resolves.toEqual({
      questions: [],
    });
  });

  it("rejects non-JSON completion content", async () => {
    const body = { candidates: [{ content: { parts: [{ text: "not json" }] } }] };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(() =>
        Promise.resolve(
          new Response(JSON.stringify(body), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }),
        ),
      ),
    );

    await expect(googleProvider.generateQuestions(input)).rejects.toMatchObject({
      code: "AI_OUTPUT_INVALID",
    });
  });

  it("retries a transient 503 and then succeeds", async () => {
    const successBody = {
      candidates: [{ content: { parts: [{ text: '{"questions":[]}' }] } }],
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify(successBody), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );
    vi.stubGlobal("fetch", fetchMock);

    await expect(googleProvider.generateQuestions(input)).resolves.toEqual({
      questions: [],
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("parses JSON wrapped in a markdown fence", async () => {
    const body = {
      candidates: [
        { content: { parts: [{ text: '```json\n{"questions":[]}\n```' }] } },
      ],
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

    await expect(googleProvider.generateQuestions(input)).resolves.toEqual({
      questions: [],
    });
  });
});

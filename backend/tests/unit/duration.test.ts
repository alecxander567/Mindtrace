import { describe, expect, it } from "vitest";
import { parseDuration } from "../../src/utils/duration.js";

describe("parseDuration", () => {
  it.each([
    ["30s", 30_000],
    ["15m", 900_000],
    ["12h", 43_200_000],
    ["30d", 2_592_000_000],
  ] as const)("parses %s", (value, expected) => {
    expect(parseDuration(value)).toBe(expected);
  });

  it.each(["15 minutes", "", "m15", "-5m"])("rejects %j", (value) => {
    expect(() => parseDuration(value)).toThrow();
  });
});

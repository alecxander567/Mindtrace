import type { ZodType } from "zod";

/** Validates untrusted server data and throws a user-safe error on mismatch. */
export function parseOrThrow<T>(schema: ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new Error("The server returned an unexpected response.");
  }
  return result.data;
}

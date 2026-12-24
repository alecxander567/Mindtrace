import "dotenv/config";
import { z } from "zod";

const PLACEHOLDER_SECRETS = new Set([
  "replace-with-a-long-random-value",
  "replace-with-a-different-long-random-value",
  "test-access-secret-at-least-32-characters-long",
  "test-refresh-secret-at-least-32-characters-long",
]);

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    DATABASE_URL: z.string().min(1),
    JWT_ACCESS_SECRET: z.string().min(32),
    JWT_REFRESH_SECRET: z.string().min(32),
    JWT_ACCESS_TTL: z.string().default("15m"),
    JWT_REFRESH_TTL: z.string().default("30d"),
    CORS_ORIGIN: z.string().default("*"),
    AI_PROVIDER: z.enum(["mock", "openrouter", "google"]).default("mock"),
    AI_API_KEY: z.string().optional(),
    AI_MODEL: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.AI_PROVIDER !== "mock") {
      if (!value.AI_API_KEY) {
        ctx.addIssue({
          code: "custom",
          path: ["AI_API_KEY"],
          message: "AI_API_KEY is required when AI_PROVIDER is not mock.",
        });
      }
      if (!value.AI_MODEL) {
        ctx.addIssue({
          code: "custom",
          path: ["AI_MODEL"],
          message: "AI_MODEL is required when AI_PROVIDER is not mock.",
        });
      }
    }

    if (value.NODE_ENV !== "production") {
      return;
    }

    if (!/^postgres(ql)?:\/\//.test(value.DATABASE_URL)) {
      ctx.addIssue({
        code: "custom",
        path: ["DATABASE_URL"],
        message: "Production DATABASE_URL must be a PostgreSQL connection string.",
      });
    }
    if (value.CORS_ORIGIN === "*") {
      ctx.addIssue({
        code: "custom",
        path: ["CORS_ORIGIN"],
        message: "Production CORS_ORIGIN must be an explicit allowlist.",
      });
    }
    if (value.JWT_ACCESS_SECRET === value.JWT_REFRESH_SECRET) {
      ctx.addIssue({
        code: "custom",
        path: ["JWT_REFRESH_SECRET"],
        message: "JWT_REFRESH_SECRET must differ from JWT_ACCESS_SECRET.",
      });
    }
    for (const [path, secret] of [
      ["JWT_ACCESS_SECRET", value.JWT_ACCESS_SECRET],
      ["JWT_REFRESH_SECRET", value.JWT_REFRESH_SECRET],
    ] as const) {
      if (PLACEHOLDER_SECRETS.has(secret)) {
        ctx.addIssue({
          code: "custom",
          path: [path],
          message: "Production secrets must not use placeholder or test values.",
        });
      }
    }
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const problems = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".") || "env"}: ${issue.message}`)
    .join("\n");
  throw new Error(`Invalid environment configuration:\n${problems}`);
}

export const env = parsed.data;
export type Env = typeof env;

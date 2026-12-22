import pino from "pino";
import { env } from "./env.js";

const level =
  env.NODE_ENV === "test" ? "error" : env.NODE_ENV === "development" ? "debug" : "info";

export const logger = pino({
  level,
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      'res.headers["set-cookie"]',
      "password",
      "refreshToken",
    ],
    censor: "[redacted]",
  },
});

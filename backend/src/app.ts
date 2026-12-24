import { randomUUID } from "node:crypto";
import cors from "cors";
import express from "express";
import type { Express } from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware.js";
import { apiRouter } from "./routes/index.js";

export function createApp(): Express {
  const app = express();
  app.disable("x-powered-by");
  if (env.NODE_ENV === "production") {
    // Render terminates TLS in front of the service. Trust its single proxy
    // hop so rate limiting sees the client IP rather than the proxy IP.
    app.set("trust proxy", 1);
  }

  app.use(helmet());
  app.use(
    cors({
      origin:
        env.CORS_ORIGIN === "*"
          ? true
          : env.CORS_ORIGIN.split(",").map((origin) => origin.trim()),
    }),
  );
  app.use(
    pinoHttp({
      logger,
      genReqId: (req) => {
        const existing = req.headers["x-request-id"];
        return typeof existing === "string" && existing.length > 0 ? existing : randomUUID();
      },
    }),
  );
  app.use(express.json({ limit: "1mb" }));

  app.use("/api/v1", apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

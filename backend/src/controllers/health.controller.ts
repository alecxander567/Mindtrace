import type { RequestHandler } from "express";
import { healthService } from "../services/health.service.js";

/** Process liveness. Deliberately independent of downstream dependencies. */
export const liveness: RequestHandler = (_req, res) => {
  res.status(200).json({ data: healthService.liveness() });
};

/** Readiness for deployment smoke checks; verifies the database. */
export const readiness: RequestHandler = async (_req, res) => {
  res.status(200).json({ data: await healthService.readiness() });
};

export const healthController = { liveness, readiness };

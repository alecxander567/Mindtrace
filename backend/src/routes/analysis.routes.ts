import { Router } from "express";
import {
  analyzeInteraction,
  getInteractionReport,
  reanalyzeInteraction,
} from "../controllers/analysis.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { aiRateLimiter } from "../middleware/rate-limit.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { interactionIdParamsSchema } from "../validators/common.js";

/** Mounted at /interactions. */
export const analysisRouter = Router();

analysisRouter.use(requireAuth);

analysisRouter.post(
  "/:interactionId/analyze",
  aiRateLimiter,
  validate({ params: interactionIdParamsSchema }),
  analyzeInteraction,
);
analysisRouter.post(
  "/:interactionId/reanalyze",
  aiRateLimiter,
  validate({ params: interactionIdParamsSchema }),
  reanalyzeInteraction,
);
analysisRouter.get(
  "/:interactionId/report",
  validate({ params: interactionIdParamsSchema }),
  getInteractionReport,
);

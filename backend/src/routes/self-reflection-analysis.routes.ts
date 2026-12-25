import { Router } from "express";
import {
  analyzeSelfReflection,
  getSelfReflectionReport,
  reanalyzeSelfReflection,
} from "../controllers/self-reflection-analysis.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { aiRateLimiter } from "../middleware/rate-limit.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { selfReflectionIdParamsSchema } from "../validators/common.js";

/** Mounted at /self-reflections. */
export const selfReflectionAnalysisRouter = Router();

selfReflectionAnalysisRouter.use(requireAuth);

selfReflectionAnalysisRouter.post(
  "/:reflectionId/analyze",
  aiRateLimiter,
  validate({ params: selfReflectionIdParamsSchema }),
  analyzeSelfReflection,
);
selfReflectionAnalysisRouter.post(
  "/:reflectionId/reanalyze",
  aiRateLimiter,
  validate({ params: selfReflectionIdParamsSchema }),
  reanalyzeSelfReflection,
);
selfReflectionAnalysisRouter.get(
  "/:reflectionId/report",
  validate({ params: selfReflectionIdParamsSchema }),
  getSelfReflectionReport,
);

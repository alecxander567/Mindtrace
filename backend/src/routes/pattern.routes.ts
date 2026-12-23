import { Router } from "express";
import { getPersonPatterns } from "../controllers/pattern.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { personIdParamsSchema } from "../validators/common.js";

/** Mounted at /people (mergeParams). */
export const personPatternRouter = Router({ mergeParams: true });

personPatternRouter.use(requireAuth);

personPatternRouter.get(
  "/:personId/patterns",
  validate({ params: personIdParamsSchema }),
  getPersonPatterns,
);

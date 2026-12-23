import { Router } from "express";
import { listTimeline } from "../controllers/timeline.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { personIdParamsSchema } from "../validators/common.js";
import { timelineQuerySchema } from "../validators/timeline.validator.js";

/** Mounted at /people (mergeParams). */
export const personTimelineRouter = Router({ mergeParams: true });

personTimelineRouter.use(requireAuth);

personTimelineRouter.get(
  "/:personId/timeline",
  validate({ params: personIdParamsSchema, query: timelineQuerySchema }),
  listTimeline,
);

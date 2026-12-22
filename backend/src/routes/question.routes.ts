import { Router } from "express";
import {
  followUpQuestions,
  generateQuestions,
  listQuestions,
  saveAnswers,
} from "../controllers/question.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { aiRateLimiter } from "../middleware/rate-limit.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { interactionIdParamsSchema } from "../validators/common.js";
import { saveAnswersSchema } from "../validators/question.validator.js";

/** Mounted at /interactions. */
export const questionRouter = Router();

questionRouter.use(requireAuth);

questionRouter.get(
  "/:interactionId/questions",
  validate({ params: interactionIdParamsSchema }),
  listQuestions,
);
questionRouter.post(
  "/:interactionId/questions/generate",
  aiRateLimiter,
  validate({ params: interactionIdParamsSchema }),
  generateQuestions,
);
questionRouter.post(
  "/:interactionId/questions/follow-up",
  aiRateLimiter,
  validate({ params: interactionIdParamsSchema }),
  followUpQuestions,
);
questionRouter.put(
  "/:interactionId/answers",
  validate({ params: interactionIdParamsSchema, body: saveAnswersSchema }),
  saveAnswers,
);

import { Router } from "express";
import {
  followUpSelfReflectionQuestions,
  generateSelfReflectionQuestions,
  listSelfReflectionQuestions,
  saveSelfReflectionAnswers,
} from "../controllers/self-reflection-question.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { aiRateLimiter } from "../middleware/rate-limit.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { selfReflectionIdParamsSchema } from "../validators/common.js";
import { saveAnswersSchema } from "../validators/question.validator.js";

/** Mounted at /self-reflections. */
export const selfReflectionQuestionRouter = Router();

selfReflectionQuestionRouter.use(requireAuth);

selfReflectionQuestionRouter.get(
  "/:reflectionId/questions",
  validate({ params: selfReflectionIdParamsSchema }),
  listSelfReflectionQuestions,
);
selfReflectionQuestionRouter.post(
  "/:reflectionId/questions/generate",
  aiRateLimiter,
  validate({ params: selfReflectionIdParamsSchema }),
  generateSelfReflectionQuestions,
);
selfReflectionQuestionRouter.post(
  "/:reflectionId/questions/follow-up",
  aiRateLimiter,
  validate({ params: selfReflectionIdParamsSchema }),
  followUpSelfReflectionQuestions,
);
selfReflectionQuestionRouter.put(
  "/:reflectionId/answers",
  validate({
    params: selfReflectionIdParamsSchema,
    body: saveAnswersSchema,
  }),
  saveSelfReflectionAnswers,
);

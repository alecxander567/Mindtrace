import { Router } from "express";
import { healthController } from "../controllers/health.controller.js";
import { accountRouter } from "./account.routes.js";
import { analysisRouter } from "./analysis.routes.js";
import { authRouter } from "./auth.routes.js";
import { interactionRouter, personInteractionRouter } from "./interaction.routes.js";
import {
  interactionObservationRouter,
  observationRouter,
  personObservationRouter,
} from "./observation.routes.js";
import { personPatternRouter } from "./pattern.routes.js";
import { personRouter } from "./person.routes.js";
import { questionRouter } from "./question.routes.js";
import { personTimelineRouter } from "./timeline.routes.js";
import { selfReflectionRouter } from "./self-reflection.routes.js";
import { selfReflectionQuestionRouter } from "./self-reflection-question.routes.js";
import { selfReflectionAnalysisRouter } from "./self-reflection-analysis.routes.js";

export const apiRouter = Router();

apiRouter.get("/health", healthController.liveness);
apiRouter.get("/health/ready", healthController.readiness);

apiRouter.use("/auth", authRouter);
apiRouter.use("/account", accountRouter);
apiRouter.use("/people", personPatternRouter);
apiRouter.use("/people", personObservationRouter);
apiRouter.use("/people", personTimelineRouter);
apiRouter.use("/people/:personId/interactions", personInteractionRouter);
apiRouter.use("/people", personRouter);
apiRouter.use("/interactions", analysisRouter);
apiRouter.use("/interactions", interactionObservationRouter);
apiRouter.use("/interactions", questionRouter);
apiRouter.use("/interactions", interactionRouter);
apiRouter.use("/observations", observationRouter);
apiRouter.use("/self-reflections", selfReflectionAnalysisRouter);
apiRouter.use("/self-reflections", selfReflectionQuestionRouter);
apiRouter.use("/self-reflections", selfReflectionRouter);

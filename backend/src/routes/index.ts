import { Router } from "express";
import { authRouter } from "./auth.routes.js";
import { interactionRouter, personInteractionRouter } from "./interaction.routes.js";
import { personRouter } from "./person.routes.js";
import { questionRouter } from "./question.routes.js";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => {
  res.status(200).json({
    data: { status: "ok", timestamp: new Date().toISOString() },
  });
});

apiRouter.use("/auth", authRouter);
apiRouter.use("/people/:personId/interactions", personInteractionRouter);
apiRouter.use("/people", personRouter);
apiRouter.use("/interactions", questionRouter);
apiRouter.use("/interactions", interactionRouter);

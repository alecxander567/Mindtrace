import { Router } from "express";
import {
  createInteraction,
  deleteInteraction,
  getInteraction,
  listInteractions,
  updateInteraction,
} from "../controllers/interaction.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  interactionIdParamsSchema,
  paginationQuerySchema,
  personIdParamsSchema,
} from "../validators/common.js";
import {
  createInteractionSchema,
  updateInteractionSchema,
} from "../validators/interaction.validator.js";

/** Mounted at /people/:personId/interactions (mergeParams). */
export const personInteractionRouter = Router({ mergeParams: true });

personInteractionRouter.use(requireAuth);

personInteractionRouter.get(
  "/",
  validate({ params: personIdParamsSchema, query: paginationQuerySchema }),
  listInteractions,
);
personInteractionRouter.post(
  "/",
  validate({ params: personIdParamsSchema, body: createInteractionSchema }),
  createInteraction,
);

/** Mounted at /interactions. */
export const interactionRouter = Router();

interactionRouter.use(requireAuth);

interactionRouter.get(
  "/:interactionId",
  validate({ params: interactionIdParamsSchema }),
  getInteraction,
);
interactionRouter.patch(
  "/:interactionId",
  validate({ params: interactionIdParamsSchema, body: updateInteractionSchema }),
  updateInteraction,
);
interactionRouter.delete(
  "/:interactionId",
  validate({ params: interactionIdParamsSchema }),
  deleteInteraction,
);

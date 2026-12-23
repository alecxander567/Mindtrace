import { Router } from "express";
import {
  createObservation,
  deleteObservation,
  listInteractionObservations,
  listPersonObservations,
  updateObservation,
} from "../controllers/observation.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  interactionIdParamsSchema,
  personIdParamsSchema,
} from "../validators/common.js";
import {
  createObservationSchema,
  listObservationsQuerySchema,
  observationIdParamsSchema,
  updateObservationSchema,
} from "../validators/observation.validator.js";

/** Mounted at /people (mergeParams). */
export const personObservationRouter = Router({ mergeParams: true });

personObservationRouter.use(requireAuth);

personObservationRouter.get(
  "/:personId/observations",
  validate({ params: personIdParamsSchema, query: listObservationsQuerySchema }),
  listPersonObservations,
);
personObservationRouter.post(
  "/:personId/observations",
  validate({ params: personIdParamsSchema, body: createObservationSchema }),
  createObservation,
);

/** Mounted at /observations. */
export const observationRouter = Router();

observationRouter.use(requireAuth);

observationRouter.patch(
  "/:observationId",
  validate({ params: observationIdParamsSchema, body: updateObservationSchema }),
  updateObservation,
);
observationRouter.delete(
  "/:observationId",
  validate({ params: observationIdParamsSchema }),
  deleteObservation,
);

/** Mounted at /interactions. */
export const interactionObservationRouter = Router();

interactionObservationRouter.use(requireAuth);

interactionObservationRouter.get(
  "/:interactionId/observations",
  validate({ params: interactionIdParamsSchema }),
  listInteractionObservations,
);

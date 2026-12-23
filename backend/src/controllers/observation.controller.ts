import type { RequestHandler } from "express";
import { observationService } from "../services/observation.service.js";
import { requireUserId } from "../utils/require-user.js";
import type {
  CreateObservationInput,
  ListObservationsQuery,
  UpdateObservationInput,
} from "../validators/observation.validator.js";

export const listInteractionObservations: RequestHandler = async (req, res) => {
  const { interactionId } = req.params as { interactionId: string };
  res.status(200).json({
    data: await observationService.listByInteraction(requireUserId(req), interactionId),
  });
};

export const listPersonObservations: RequestHandler = async (req, res) => {
  const { personId } = req.params as { personId: string };
  const query = (req.validatedQuery ?? {}) as unknown as ListObservationsQuery;
  const { items, meta } = await observationService.listByPerson(
    requireUserId(req),
    personId,
    query,
  );
  res.status(200).json({ data: items, meta });
};

export const createObservation: RequestHandler = async (req, res) => {
  const { personId } = req.params as { personId: string };
  const observation = await observationService.create(
    requireUserId(req),
    personId,
    req.body as CreateObservationInput,
  );
  res.status(201).json({ data: observation });
};

export const updateObservation: RequestHandler = async (req, res) => {
  const { observationId } = req.params as { observationId: string };
  res.status(200).json({
    data: await observationService.update(
      requireUserId(req),
      observationId,
      req.body as UpdateObservationInput,
    ),
  });
};

export const deleteObservation: RequestHandler = async (req, res) => {
  const { observationId } = req.params as { observationId: string };
  await observationService.remove(requireUserId(req), observationId);
  res.status(204).send();
};

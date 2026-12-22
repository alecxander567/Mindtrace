import type { RequestHandler } from "express";
import { interactionService } from "../services/interaction.service.js";
import { requireUserId } from "../utils/require-user.js";
import type { PaginationQuery } from "../validators/common.js";
import type {
  CreateInteractionInput,
  UpdateInteractionInput,
} from "../validators/interaction.validator.js";

export const listInteractions: RequestHandler = async (req, res) => {
  const { personId } = req.params as { personId: string };
  const pagination = (req.validatedQuery ?? {}) as unknown as PaginationQuery;
  const { items, meta } = await interactionService.list(
    requireUserId(req),
    personId,
    pagination,
  );
  res.status(200).json({ data: items, meta });
};

export const createInteraction: RequestHandler = async (req, res) => {
  const { personId } = req.params as { personId: string };
  const interaction = await interactionService.create(
    requireUserId(req),
    personId,
    req.body as CreateInteractionInput,
  );
  res.status(201).json({ data: interaction });
};

export const getInteraction: RequestHandler = async (req, res) => {
  const { interactionId } = req.params as { interactionId: string };
  res
    .status(200)
    .json({ data: await interactionService.get(requireUserId(req), interactionId) });
};

export const updateInteraction: RequestHandler = async (req, res) => {
  const { interactionId } = req.params as { interactionId: string };
  const interaction = await interactionService.update(
    requireUserId(req),
    interactionId,
    req.body as UpdateInteractionInput,
  );
  res.status(200).json({ data: interaction });
};

export const deleteInteraction: RequestHandler = async (req, res) => {
  const { interactionId } = req.params as { interactionId: string };
  await interactionService.remove(requireUserId(req), interactionId);
  res.status(204).send();
};

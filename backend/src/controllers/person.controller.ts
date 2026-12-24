import type { RequestHandler } from "express";
import { personService } from "../services/person.service.js";
import { requireUserId } from "../utils/require-user.js";
import type {
  CreatePersonInput,
  UpdatePersonInput,
} from "../validators/person.validator.js";

export const listPeople: RequestHandler = async (req, res) => {
  const { status } = (req.validatedQuery ?? {}) as { status?: string };
  res.status(200).json({ data: await personService.list(requireUserId(req), status) });
};

export const createPerson: RequestHandler = async (req, res) => {
  const person = await personService.create(requireUserId(req), req.body as CreatePersonInput);
  res.status(201).json({ data: person });
};

export const getPerson: RequestHandler = async (req, res) => {
  const { personId } = req.params as { personId: string };
  res.status(200).json({ data: await personService.get(requireUserId(req), personId) });
};

export const updatePerson: RequestHandler = async (req, res) => {
  const { personId } = req.params as { personId: string };
  const person = await personService.update(
    requireUserId(req),
    personId,
    req.body as UpdatePersonInput,
  );
  res.status(200).json({ data: person });
};

export const archivePerson: RequestHandler = async (req, res) => {
  const { personId } = req.params as { personId: string };
  res.status(200).json({ data: await personService.archive(requireUserId(req), personId) });
};

export const restorePerson: RequestHandler = async (req, res) => {
  const { personId } = req.params as { personId: string };
  res.status(200).json({ data: await personService.restore(requireUserId(req), personId) });
};

export const deletePerson: RequestHandler = async (req, res) => {
  const { personId } = req.params as { personId: string };
  await personService.remove(requireUserId(req), personId);
  res.status(204).send();
};

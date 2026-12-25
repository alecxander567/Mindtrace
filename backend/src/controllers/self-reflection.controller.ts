import type { RequestHandler } from "express";
import { selfReflectionService } from "../services/self-reflection.service.js";
import { requireUserId } from "../utils/require-user.js";
import type { PaginationQuery } from "../validators/common.js";
import type {
  CreateSelfReflectionInput,
  UpdateSelfReflectionInput,
} from "../validators/self-reflection.validator.js";

export const listSelfReflections: RequestHandler = async (req, res) => {
  const pagination = (req.validatedQuery ?? {}) as unknown as PaginationQuery;
  const { items, meta } = await selfReflectionService.list(
    requireUserId(req),
    pagination,
  );
  res.status(200).json({ data: items, meta });
};

export const createSelfReflection: RequestHandler = async (req, res) => {
  const reflection = await selfReflectionService.create(
    requireUserId(req),
    req.body as CreateSelfReflectionInput,
  );
  res.status(201).json({ data: reflection });
};

export const getSelfReflection: RequestHandler = async (req, res) => {
  const { reflectionId } = req.params as { reflectionId: string };
  res.status(200).json({
    data: await selfReflectionService.get(requireUserId(req), reflectionId),
  });
};

export const updateSelfReflection: RequestHandler = async (req, res) => {
  const { reflectionId } = req.params as { reflectionId: string };
  const reflection = await selfReflectionService.update(
    requireUserId(req),
    reflectionId,
    req.body as UpdateSelfReflectionInput,
  );
  res.status(200).json({ data: reflection });
};

export const deleteSelfReflection: RequestHandler = async (req, res) => {
  const { reflectionId } = req.params as { reflectionId: string };
  await selfReflectionService.remove(requireUserId(req), reflectionId);
  res.status(204).send();
};

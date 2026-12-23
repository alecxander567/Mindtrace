import type { RequestHandler } from "express";
import { patternService } from "../services/pattern.service.js";
import { requireUserId } from "../utils/require-user.js";

export const getPersonPatterns: RequestHandler = async (req, res) => {
  const { personId } = req.params as { personId: string };
  res.status(200).json({
    data: await patternService.summarize(requireUserId(req), personId),
  });
};

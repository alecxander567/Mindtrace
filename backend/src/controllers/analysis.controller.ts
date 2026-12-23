import type { RequestHandler } from "express";
import { analysisService } from "../services/analysis.service.js";
import { requireUserId } from "../utils/require-user.js";

export const analyzeInteraction: RequestHandler = async (req, res) => {
  const { interactionId } = req.params as { interactionId: string };
  res.status(200).json({
    data: await analysisService.analyze(requireUserId(req), interactionId),
  });
};

export const reanalyzeInteraction: RequestHandler = async (req, res) => {
  const { interactionId } = req.params as { interactionId: string };
  res.status(200).json({
    data: await analysisService.analyze(requireUserId(req), interactionId),
  });
};

export const getInteractionReport: RequestHandler = async (req, res) => {
  const { interactionId } = req.params as { interactionId: string };
  res.status(200).json({
    data: await analysisService.getReport(requireUserId(req), interactionId),
  });
};

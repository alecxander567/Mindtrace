import type { RequestHandler } from "express";
import { selfReflectionAnalysisService } from "../services/self-reflection-analysis.service.js";
import { requireUserId } from "../utils/require-user.js";

export const analyzeSelfReflection: RequestHandler = async (req, res) => {
  const { reflectionId } = req.params as { reflectionId: string };
  res.status(200).json({
    data: await selfReflectionAnalysisService.analyze(requireUserId(req), reflectionId),
  });
};

export const reanalyzeSelfReflection: RequestHandler = async (req, res) => {
  const { reflectionId } = req.params as { reflectionId: string };
  res.status(200).json({
    data: await selfReflectionAnalysisService.analyze(requireUserId(req), reflectionId),
  });
};

export const getSelfReflectionReport: RequestHandler = async (req, res) => {
  const { reflectionId } = req.params as { reflectionId: string };
  res.status(200).json({
    data: await selfReflectionAnalysisService.getReport(requireUserId(req), reflectionId),
  });
};

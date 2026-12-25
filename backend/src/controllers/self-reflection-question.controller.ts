import type { RequestHandler } from "express";
import { selfReflectionQuestionService } from "../services/self-reflection-question.service.js";
import { requireUserId } from "../utils/require-user.js";
import type { SaveAnswersInput } from "../validators/question.validator.js";

export const listSelfReflectionQuestions: RequestHandler = async (req, res) => {
  const { reflectionId } = req.params as { reflectionId: string };
  res.status(200).json({
    data: await selfReflectionQuestionService.list(requireUserId(req), reflectionId),
  });
};

export const generateSelfReflectionQuestions: RequestHandler = async (req, res) => {
  const { reflectionId } = req.params as { reflectionId: string };
  res.status(200).json({
    data: await selfReflectionQuestionService.generate(requireUserId(req), reflectionId),
  });
};

export const followUpSelfReflectionQuestions: RequestHandler = async (req, res) => {
  const { reflectionId } = req.params as { reflectionId: string };
  res.status(200).json({
    data: await selfReflectionQuestionService.followUp(requireUserId(req), reflectionId),
  });
};

export const saveSelfReflectionAnswers: RequestHandler = async (req, res) => {
  const { reflectionId } = req.params as { reflectionId: string };
  const { answers } = req.body as SaveAnswersInput;
  res.status(200).json({
    data: await selfReflectionQuestionService.saveAnswers(
      requireUserId(req),
      reflectionId,
      answers,
    ),
  });
};

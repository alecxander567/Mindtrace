import type { RequestHandler } from "express";
import { questionService } from "../services/question.service.js";
import { requireUserId } from "../utils/require-user.js";
import type { SaveAnswersInput } from "../validators/question.validator.js";

export const listQuestions: RequestHandler = async (req, res) => {
  const { interactionId } = req.params as { interactionId: string };
  res
    .status(200)
    .json({ data: await questionService.list(requireUserId(req), interactionId) });
};

export const generateQuestions: RequestHandler = async (req, res) => {
  const { interactionId } = req.params as { interactionId: string };
  res
    .status(200)
    .json({ data: await questionService.generate(requireUserId(req), interactionId) });
};

export const followUpQuestions: RequestHandler = async (req, res) => {
  const { interactionId } = req.params as { interactionId: string };
  res
    .status(200)
    .json({ data: await questionService.followUp(requireUserId(req), interactionId) });
};

export const saveAnswers: RequestHandler = async (req, res) => {
  const { interactionId } = req.params as { interactionId: string };
  const { answers } = req.body as SaveAnswersInput;
  res.status(200).json({
    data: await questionService.saveAnswers(requireUserId(req), interactionId, answers),
  });
};

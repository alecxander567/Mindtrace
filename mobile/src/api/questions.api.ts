import { z } from "zod";
import { apiRequest } from "./client";
import { parseOrThrow } from "./parse";
import { followUpQuestionSchema } from "./schemas";
import type { FollowUpQuestion } from "../types/domain";

const questionListSchema = z.array(followUpQuestionSchema);

export interface AnswerInput {
  questionId: string;
  answerText: string;
}

export async function listQuestions(
  accessToken: string,
  interactionId: string,
): Promise<FollowUpQuestion[]> {
  const data = await apiRequest<unknown>(`/interactions/${interactionId}/questions`, {
    accessToken,
  });
  return parseOrThrow(questionListSchema, data);
}

export async function generateQuestions(
  accessToken: string,
  interactionId: string,
): Promise<FollowUpQuestion[]> {
  const data = await apiRequest<unknown>(
    `/interactions/${interactionId}/questions/generate`,
    { method: "POST", accessToken },
  );
  return parseOrThrow(questionListSchema, data);
}

export async function followUpQuestions(
  accessToken: string,
  interactionId: string,
): Promise<FollowUpQuestion[]> {
  const data = await apiRequest<unknown>(
    `/interactions/${interactionId}/questions/follow-up`,
    { method: "POST", accessToken },
  );
  return parseOrThrow(questionListSchema, data);
}

export async function saveAnswers(
  accessToken: string,
  interactionId: string,
  answers: AnswerInput[],
): Promise<FollowUpQuestion[]> {
  const data = await apiRequest<unknown>(`/interactions/${interactionId}/answers`, {
    method: "PUT",
    body: { answers },
    accessToken,
  });
  return parseOrThrow(questionListSchema, data);
}

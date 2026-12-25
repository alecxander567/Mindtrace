import { z } from "zod";
import { apiRequest } from "./client";
import { parseOrThrow } from "./parse";
import { selfReflectionQuestionSchema } from "./schemas";
import type { SelfReflectionQuestion } from "../types/domain";
import type { AnswerInput } from "./questions.api";

const questionListSchema = z.array(selfReflectionQuestionSchema);

export async function listSelfReflectionQuestions(
  accessToken: string,
  reflectionId: string,
): Promise<SelfReflectionQuestion[]> {
  const data = await apiRequest<unknown>(
    `/self-reflections/${reflectionId}/questions`,
    { accessToken },
  );
  return parseOrThrow(questionListSchema, data);
}

export async function generateSelfReflectionQuestions(
  accessToken: string,
  reflectionId: string,
): Promise<SelfReflectionQuestion[]> {
  const data = await apiRequest<unknown>(
    `/self-reflections/${reflectionId}/questions/generate`,
    { method: "POST", accessToken },
  );
  return parseOrThrow(questionListSchema, data);
}

export async function followUpSelfReflectionQuestions(
  accessToken: string,
  reflectionId: string,
): Promise<SelfReflectionQuestion[]> {
  const data = await apiRequest<unknown>(
    `/self-reflections/${reflectionId}/questions/follow-up`,
    { method: "POST", accessToken },
  );
  return parseOrThrow(questionListSchema, data);
}

export async function saveSelfReflectionAnswers(
  accessToken: string,
  reflectionId: string,
  answers: AnswerInput[],
): Promise<SelfReflectionQuestion[]> {
  const data = await apiRequest<unknown>(
    `/self-reflections/${reflectionId}/answers`,
    { method: "PUT", body: { answers }, accessToken },
  );
  return parseOrThrow(questionListSchema, data);
}

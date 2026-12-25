import { apiRequest } from "./client";
import { parseOrThrow } from "./parse";
import {
  analyzeSelfReflectionResultSchema,
  selfReflectionReportSchema,
} from "./schemas";
import type {
  AnalyzeSelfReflectionResult,
  SelfReflectionReport,
} from "../types/domain";

export async function analyzeSelfReflection(
  accessToken: string,
  reflectionId: string,
): Promise<AnalyzeSelfReflectionResult> {
  const data = await apiRequest<unknown>(
    `/self-reflections/${reflectionId}/analyze`,
    { method: "POST", accessToken },
  );
  return parseOrThrow(analyzeSelfReflectionResultSchema, data);
}

export async function reanalyzeSelfReflection(
  accessToken: string,
  reflectionId: string,
): Promise<AnalyzeSelfReflectionResult> {
  const data = await apiRequest<unknown>(
    `/self-reflections/${reflectionId}/reanalyze`,
    { method: "POST", accessToken },
  );
  return parseOrThrow(analyzeSelfReflectionResultSchema, data);
}

export async function getSelfReflectionReport(
  accessToken: string,
  reflectionId: string,
): Promise<SelfReflectionReport> {
  const data = await apiRequest<unknown>(
    `/self-reflections/${reflectionId}/report`,
    { accessToken },
  );
  return parseOrThrow(selfReflectionReportSchema, data);
}

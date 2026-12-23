import { apiRequest } from "./client";
import { parseOrThrow } from "./parse";
import { analyzeInteractionResultSchema, analysisReportSchema } from "./schemas";
import type { AnalysisReport, AnalyzeInteractionResult } from "../types/domain";

export async function analyzeInteraction(
  accessToken: string,
  interactionId: string,
): Promise<AnalyzeInteractionResult> {
  const data = await apiRequest<unknown>(`/interactions/${interactionId}/analyze`, {
    method: "POST",
    accessToken,
  });
  return parseOrThrow(analyzeInteractionResultSchema, data);
}

export async function reanalyzeInteraction(
  accessToken: string,
  interactionId: string,
): Promise<AnalyzeInteractionResult> {
  const data = await apiRequest<unknown>(`/interactions/${interactionId}/reanalyze`, {
    method: "POST",
    accessToken,
  });
  return parseOrThrow(analyzeInteractionResultSchema, data);
}

export async function getInteractionReport(
  accessToken: string,
  interactionId: string,
): Promise<AnalysisReport> {
  const data = await apiRequest<unknown>(`/interactions/${interactionId}/report`, {
    accessToken,
  });
  return parseOrThrow(analysisReportSchema, data);
}

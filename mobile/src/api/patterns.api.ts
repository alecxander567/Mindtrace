import { z } from "zod";
import { apiRequest } from "./client";
import { parseOrThrow } from "./parse";
import { behaviorPatternSchema } from "./schemas";
import type { BehaviorPattern } from "../types/domain";

const patternListSchema = z.array(behaviorPatternSchema);

export async function listPatterns(
  accessToken: string,
  personId: string,
): Promise<BehaviorPattern[]> {
  const data = await apiRequest<unknown>(`/people/${personId}/patterns`, {
    accessToken,
  });
  return parseOrThrow(patternListSchema, data);
}

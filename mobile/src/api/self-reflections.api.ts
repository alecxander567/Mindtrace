import { z } from "zod";
import { apiRequest, apiRequestEnvelope } from "./client";
import { parseOrThrow } from "./parse";
import { interactionPageMetaSchema, selfReflectionSchema } from "./schemas";
import type { SelfEnergy, SelfMood, SelfReflection } from "../types/domain";

export interface SelfReflectionInput {
  occurredAt: string;
  mood?: SelfMood | null;
  energy?: SelfEnergy | null;
  context?: string;
  whatHappened: string;
  howIFelt?: string;
  detailedNarrative?: string;
  interpretation?: string;
}

export interface SelfReflectionPage {
  items: SelfReflection[];
  nextCursor: string | null;
  hasMore: boolean;
}

export async function listSelfReflections(
  accessToken: string,
  cursor?: string,
): Promise<SelfReflectionPage> {
  const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
  const envelope = await apiRequestEnvelope<unknown>(
    `/self-reflections${query}`,
    { accessToken },
  );

  const items = parseOrThrow(z.array(selfReflectionSchema), envelope.data);
  const meta = parseOrThrow(interactionPageMetaSchema, envelope.meta ?? {
    nextCursor: null,
    hasMore: false,
  });

  return { items, nextCursor: meta.nextCursor, hasMore: meta.hasMore };
}

export async function createSelfReflection(
  accessToken: string,
  input: SelfReflectionInput,
): Promise<SelfReflection> {
  const data = await apiRequest<unknown>(`/self-reflections`, {
    method: "POST",
    body: input,
    accessToken,
  });
  return parseOrThrow(selfReflectionSchema, data);
}

export async function getSelfReflection(
  accessToken: string,
  reflectionId: string,
): Promise<SelfReflection> {
  const data = await apiRequest<unknown>(`/self-reflections/${reflectionId}`, {
    accessToken,
  });
  return parseOrThrow(selfReflectionSchema, data);
}

export async function updateSelfReflection(
  accessToken: string,
  reflectionId: string,
  input: Partial<SelfReflectionInput> & { status?: SelfReflection["status"] },
): Promise<SelfReflection> {
  const data = await apiRequest<unknown>(`/self-reflections/${reflectionId}`, {
    method: "PATCH",
    body: input,
    accessToken,
  });
  return parseOrThrow(selfReflectionSchema, data);
}

export async function deleteSelfReflection(
  accessToken: string,
  reflectionId: string,
): Promise<void> {
  await apiRequest<void>(`/self-reflections/${reflectionId}`, {
    method: "DELETE",
    accessToken,
  });
}

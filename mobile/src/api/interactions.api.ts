import { z } from "zod";
import { apiRequest, apiRequestEnvelope } from "./client";
import { parseOrThrow } from "./parse";
import { interactionPageMetaSchema, interactionSchema } from "./schemas";
import type { Interaction, InteractionChannel } from "../types/domain";

export interface InteractionInput {
  occurredAt: string;
  interactionChannel: InteractionChannel;
  context?: string;
  initialObservation: string;
  detailedNarrative?: string;
  userReflection?: string;
  userInterpretation?: string;
}

export interface InteractionPage {
  items: Interaction[];
  nextCursor: string | null;
  hasMore: boolean;
}

export async function listInteractions(
  accessToken: string,
  personId: string,
  cursor?: string,
): Promise<InteractionPage> {
  const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
  const envelope = await apiRequestEnvelope<unknown>(
    `/people/${personId}/interactions${query}`,
    { accessToken },
  );

  const items = parseOrThrow(z.array(interactionSchema), envelope.data);
  const meta = parseOrThrow(interactionPageMetaSchema, envelope.meta ?? {
    nextCursor: null,
    hasMore: false,
  });

  return { items, nextCursor: meta.nextCursor, hasMore: meta.hasMore };
}

export async function createInteraction(
  accessToken: string,
  personId: string,
  input: InteractionInput,
): Promise<Interaction> {
  const data = await apiRequest<unknown>(`/people/${personId}/interactions`, {
    method: "POST",
    body: input,
    accessToken,
  });
  return parseOrThrow(interactionSchema, data);
}

export async function getInteraction(
  accessToken: string,
  interactionId: string,
): Promise<Interaction> {
  const data = await apiRequest<unknown>(`/interactions/${interactionId}`, { accessToken });
  return parseOrThrow(interactionSchema, data);
}

export async function updateInteraction(
  accessToken: string,
  interactionId: string,
  input: Partial<InteractionInput> & { status?: Interaction["status"] },
): Promise<Interaction> {
  const data = await apiRequest<unknown>(`/interactions/${interactionId}`, {
    method: "PATCH",
    body: input,
    accessToken,
  });
  return parseOrThrow(interactionSchema, data);
}

export async function deleteInteraction(
  accessToken: string,
  interactionId: string,
): Promise<void> {
  await apiRequest<void>(`/interactions/${interactionId}`, {
    method: "DELETE",
    accessToken,
  });
}

import { z } from "zod";
import { apiRequestEnvelope } from "./client";
import { parseOrThrow } from "./parse";
import { interactionPageMetaSchema, timelineEntrySchema } from "./schemas";
import type {
  BehaviorCategory,
  InteractionChannel,
  InteractionStatus,
  TimelineEntry,
} from "../types/domain";

export interface TimelineFilters {
  from?: string;
  to?: string;
  channel?: InteractionChannel;
  status?: InteractionStatus;
  category?: BehaviorCategory;
  cursor?: string;
}

export interface TimelinePage {
  items: TimelineEntry[];
  nextCursor: string | null;
  hasMore: boolean;
}

export async function listTimeline(
  accessToken: string,
  personId: string,
  filters: TimelineFilters = {},
): Promise<TimelinePage> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) {
      params.set(key, value);
    }
  }

  const query = params.toString() ? `?${params.toString()}` : "";
  const envelope = await apiRequestEnvelope<unknown>(
    `/people/${personId}/timeline${query}`,
    { accessToken },
  );

  const items = parseOrThrow(z.array(timelineEntrySchema), envelope.data);
  const meta = parseOrThrow(interactionPageMetaSchema, envelope.meta ?? {
    nextCursor: null,
    hasMore: false,
  });

  return { items, nextCursor: meta.nextCursor, hasMore: meta.hasMore };
}

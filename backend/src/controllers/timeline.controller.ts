import type { RequestHandler } from "express";
import { timelineService } from "../services/timeline.service.js";
import { requireUserId } from "../utils/require-user.js";
import type { TimelineQuery } from "../validators/timeline.validator.js";

export const listTimeline: RequestHandler = async (req, res) => {
  const { personId } = req.params as { personId: string };
  const query = (req.validatedQuery ?? {}) as unknown as TimelineQuery;
  const { items, meta } = await timelineService.list(requireUserId(req), personId, query);
  res.status(200).json({ data: items, meta });
};

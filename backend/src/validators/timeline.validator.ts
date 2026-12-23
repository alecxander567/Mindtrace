import { z } from "zod";
import { BEHAVIOR_CATEGORIES } from "../types/domain.js";
import { paginationQuerySchema } from "./common.js";

const channelSchema = z.enum(["in_person", "chat", "call", "group", "other"]);
const statusSchema = z.enum(["draft", "pending", "analyzed"]);

export const timelineQuerySchema = paginationQuerySchema
  .extend({
    from: z.coerce.date().optional(),
    to: z.coerce.date().optional(),
    channel: channelSchema.optional(),
    status: statusSchema.optional(),
    category: z.enum(BEHAVIOR_CATEGORIES).optional(),
  })
  .refine((value) => !value.from || !value.to || value.from <= value.to, {
    message: "`from` must be before `to`.",
    path: ["from"],
  });

export type TimelineQuery = z.infer<typeof timelineQuerySchema>;

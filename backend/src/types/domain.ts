export const MonitoringStatus = {
  Active: "active",
  Archived: "archived",
} as const;
export type MonitoringStatus = (typeof MonitoringStatus)[keyof typeof MonitoringStatus];

export const InteractionChannel = {
  InPerson: "in_person",
  Chat: "chat",
  Call: "call",
  Group: "group",
  Other: "other",
} as const;
export type InteractionChannel = (typeof InteractionChannel)[keyof typeof InteractionChannel];

export const InteractionStatus = {
  Draft: "draft",
  Pending: "pending",
  Analyzed: "analyzed",
} as const;
export type InteractionStatus = (typeof InteractionStatus)[keyof typeof InteractionStatus];

export const QuestionType = {
  Choice: "choice",
  FreeText: "free_text",
} as const;
export type QuestionType = (typeof QuestionType)[keyof typeof QuestionType];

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

/** Controlled behavior categories shared by AI extraction and user edits. */
export const BehaviorCategory = {
  Support: "support",
  Criticism: "criticism",
  Dismissiveness: "dismissiveness",
  Respect: "respect",
  BoundaryPressure: "boundary_pressure",
  Honesty: "honesty",
  Avoidance: "avoidance",
  Responsiveness: "responsiveness",
  Other: "other",
} as const;
export type BehaviorCategory = (typeof BehaviorCategory)[keyof typeof BehaviorCategory];
export const BEHAVIOR_CATEGORIES = Object.values(BehaviorCategory) as [
  BehaviorCategory,
  ...BehaviorCategory[],
];

export const BehaviorPolarity = {
  Positive: "positive",
  Neutral: "neutral",
  Concerning: "concerning",
} as const;
export type BehaviorPolarity = (typeof BehaviorPolarity)[keyof typeof BehaviorPolarity];
export const BEHAVIOR_POLARITIES = Object.values(BehaviorPolarity) as [
  BehaviorPolarity,
  ...BehaviorPolarity[],
];

/**
 * Where an observation came from. `ai_extracted` was produced and reviewed by
 * the AI during analysis (the review step in the AI-first flow; reanalysis may
 * replace it); `user_confirmed` is an AI extraction the user kept or corrected
 * via the API; `user_entered` was written by the user from the start.
 */
export const ObservationSourceType = {
  UserEntered: "user_entered",
  AiExtracted: "ai_extracted",
  UserConfirmed: "user_confirmed",
} as const;
export type ObservationSourceType =
  (typeof ObservationSourceType)[keyof typeof ObservationSourceType];

export const SelfReflectionStatus = {
  Draft: "draft",
  Pending: "pending",
  Analyzed: "analyzed",
} as const;
export type SelfReflectionStatus =
  (typeof SelfReflectionStatus)[keyof typeof SelfReflectionStatus];

/** Optional structured mood recorded with a self-reflection (chips in the UI). */
export const SelfMood = {
  VeryLow: "very_low",
  Low: "low",
  Neutral: "neutral",
  Good: "good",
  Great: "great",
} as const;
export type SelfMood = (typeof SelfMood)[keyof typeof SelfMood];
export const SELF_MOODS = Object.values(SelfMood) as [SelfMood, ...SelfMood[]];

/** Optional structured energy recorded with a self-reflection. */
export const SelfEnergy = {
  VeryLow: "very_low",
  Low: "low",
  Neutral: "neutral",
  High: "high",
  VeryHigh: "very_high",
} as const;
export type SelfEnergy = (typeof SelfEnergy)[keyof typeof SelfEnergy];
export const SELF_ENERGIES = Object.values(SelfEnergy) as [SelfEnergy, ...SelfEnergy[]];

export const PatternFrequencyLabel = {
  Isolated: "isolated",
  Occasional: "occasional",
  Frequent: "frequent",
  RecurringAcrossContexts: "recurring_across_contexts",
} as const;
export type PatternFrequencyLabel =
  (typeof PatternFrequencyLabel)[keyof typeof PatternFrequencyLabel];

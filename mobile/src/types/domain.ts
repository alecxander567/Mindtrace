export type InteractionChannel = "in_person" | "chat" | "call" | "group" | "other";
export type InteractionStatus = "draft" | "pending" | "analyzed";
export type QuestionType = "choice" | "free_text";

export type BehaviorCategory =
  | "support"
  | "criticism"
  | "dismissiveness"
  | "respect"
  | "boundary_pressure"
  | "honesty"
  | "avoidance"
  | "responsiveness"
  | "other";
export type BehaviorPolarity = "positive" | "neutral" | "concerning";
export type ObservationSourceType = "user_entered" | "ai_extracted" | "user_confirmed";
export type PatternFrequencyLabel =
  | "isolated"
  | "occasional"
  | "frequent"
  | "recurring_across_contexts";
export type PatternTrend =
  | "increasing"
  | "decreasing"
  | "unchanged"
  | "insufficient_data";
export type ReadingKind = "emotion" | "intent" | "motive";
export type EvidenceStrength = "weak" | "moderate" | "strong";

export const READING_KIND_LABELS: Record<ReadingKind, string> = {
  emotion: "Possible emotion",
  intent: "Possible intention",
  motive: "Possible motive",
};

export const EVIDENCE_LABELS: Record<EvidenceStrength, string> = {
  weak: "Weak evidence",
  moderate: "Moderate evidence",
  strong: "Strong evidence",
};

export const CATEGORY_LABELS: Record<BehaviorCategory, string> = {
  support: "Support",
  criticism: "Criticism",
  dismissiveness: "Dismissiveness",
  respect: "Respect",
  boundary_pressure: "Boundary pressure",
  honesty: "Honesty",
  avoidance: "Avoidance",
  responsiveness: "Responsiveness",
  other: "Other",
};

export const POLARITY_LABELS: Record<BehaviorPolarity, string> = {
  positive: "Positive",
  neutral: "Neutral",
  concerning: "Concerning",
};
export const POLARITIES = Object.keys(POLARITY_LABELS) as BehaviorPolarity[];

export const FREQUENCY_LABELS: Record<PatternFrequencyLabel, string> = {
  isolated: "Isolated",
  occasional: "Occasional",
  frequent: "Frequent",
  recurring_across_contexts: "Recurring across contexts",
};

export const TREND_LABELS: Record<PatternTrend, string> = {
  increasing: "Increasing",
  decreasing: "Decreasing",
  unchanged: "Steady",
  insufficient_data: "Not enough data",
};

export const CHANNEL_LABELS: Record<InteractionChannel, string> = {
  in_person: "In person",
  chat: "Chat",
  call: "Call",
  group: "Group",
  other: "Other",
};

export const CHANNELS = Object.keys(CHANNEL_LABELS) as InteractionChannel[];

export interface PersonProfile {
  id: string;
  displayName: string;
  relationshipType: string | null;
  privateNotes: string | null;
  monitoringStatus: "active" | "archived";
  createdAt: string;
  updatedAt: string;
}

export interface QuestionAnswer {
  id: string;
  questionId: string;
  answerText: string;
  answeredAt: string;
}

export interface FollowUpQuestion {
  id: string;
  interactionId: string;
  questionText: string;
  questionType: QuestionType;
  optionsJson: string[] | null;
  displayOrder: number;
  createdAt: string;
  answer: QuestionAnswer | null;
}

export interface Interaction {
  id: string;
  personProfileId: string;
  occurredAt: string;
  interactionChannel: InteractionChannel;
  context: string | null;
  initialObservation: string;
  detailedNarrative: string | null;
  userReflection: string | null;
  userInterpretation: string | null;
  status: InteractionStatus;
  createdAt: string;
  updatedAt: string;
  questions?: FollowUpQuestion[];
  observations?: BehaviorObservation[];
}

export interface BehaviorObservation {
  id: string;
  interactionId: string;
  category: BehaviorCategory;
  description: string;
  polarity: BehaviorPolarity;
  sourceType: ObservationSourceType;
  createdAt: string;
  updatedAt: string;
  interaction?: {
    id: string;
    occurredAt: string;
    interactionChannel: InteractionChannel;
  };
}

export interface PossibleReading {
  reading: string;
  kind: ReadingKind;
  evidence_strength: EvidenceStrength;
  evidence_for?: string[];
  evidence_against?: string[];
}

export interface ReportFacts {
  channel: InteractionChannel;
  occurredAt: string;
  questionCount: number;
  answeredQuestionCount: number;
  observationCount: number;
  reviewedObservationCount: number;
  narrativeIncluded: boolean;
}

export interface AnalysisReportContent {
  summary: string;
  observations: {
    description: string;
    category: BehaviorCategory;
    polarity: BehaviorPolarity;
  }[];
  possible_interpretations: {
    explanation: string;
    supporting_details: string[];
    limitations: string[];
  }[];
  alternative_explanations: string[];
  missing_context: string[];
  possible_readings?: PossibleReading[];
  suggested_next_steps: string[];
  limitations: string[];
}

export interface AnalysisReport {
  id: string;
  interactionId: string;
  reportVersion: number;
  modelProvider: string;
  modelName: string;
  promptVersion: string;
  generatedAt: string;
  isCurrent: boolean;
  isStale: boolean;
  content: AnalysisReportContent;
  facts?: ReportFacts;
  evidence?: {
    id: string;
    description: string;
    category: BehaviorCategory;
    polarity: BehaviorPolarity;
    sourceType: ObservationSourceType;
  }[];
}

export interface AnalyzeInteractionResult {
  report: AnalysisReport;
  needsMoreContext: boolean;
}

export interface BehaviorPattern {
  id: string;
  category: BehaviorCategory;
  summary: string;
  frequencyLabel: PatternFrequencyLabel;
  occurrenceCount: number;
  relevantInteractionCount: number;
  firstObservedAt: string;
  lastObservedAt: string;
  updatedAt: string;
  trend?: PatternTrend;
  changeSummary?: string;
  occurrences: {
    id: string;
    behaviorObservation: BehaviorObservation;
  }[];
}

export interface TimelineReportMeta {
  id: string;
  reportVersion: number;
  generatedAt: string;
}

export interface TimelineEntry extends Interaction {
  observations: BehaviorObservation[];
  reports: TimelineReportMeta[];
}

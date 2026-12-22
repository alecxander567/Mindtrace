export type InteractionChannel = "in_person" | "chat" | "call" | "group" | "other";
export type InteractionStatus = "draft" | "pending" | "analyzed";
export type QuestionType = "choice" | "free_text";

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
}

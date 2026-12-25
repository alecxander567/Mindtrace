import type { NavigatorScreenParams } from "@react-navigation/native";

export type AuthStackParamList = {
  Onboarding: undefined;
  Login: undefined;
  Register: undefined;
};

export type PeopleStackParamList = {
  PeopleList: undefined;
  PersonDetail: { personId: string };
  PersonForm: { personId?: string };
  InteractionForm: { personId: string; interactionId?: string };
  InteractionDetail: { interactionId: string };
  Questions: { interactionId: string };
  Report: { interactionId: string };
  Timeline: { personId: string; displayName?: string };
  Patterns: { personId: string };
};

export type SelfReflectionStackParamList = {
  SelfReflectionList: undefined;
  SelfReflectionForm: { reflectionId?: string };
  SelfReflectionDetail: { reflectionId: string };
  SelfReflectionQuestions: { reflectionId: string };
  SelfReflectionReport: { reflectionId: string };
};

export type MainTabParamList = {
  People: NavigatorScreenParams<PeopleStackParamList> | undefined;
  Self: NavigatorScreenParams<SelfReflectionStackParamList> | undefined;
  Archived: undefined;
  Settings: undefined;
};

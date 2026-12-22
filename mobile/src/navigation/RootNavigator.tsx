import { DefaultTheme, NavigationContainer } from "@react-navigation/native";
import type { Theme } from "@react-navigation/native";
import { LoadingState } from "../components/LoadingState";
import { useAuth } from "../features/auth/useAuth";
import { colors } from "../theme";
import { AuthStack } from "./AuthStack";
import { MainTabs } from "./MainTabs";

const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.brand[600],
    background: colors.neutral.background,
    card: colors.neutral.surface,
    text: colors.neutral.textPrimary,
    border: colors.neutral.border,
    notification: colors.semantic.danger,
  },
};

export function RootNavigator() {
  const { status } = useAuth();

  if (status === "loading") {
    return <LoadingState message="Restoring your session..." />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {status === "authenticated" ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}

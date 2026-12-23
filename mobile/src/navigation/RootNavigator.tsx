import { DefaultTheme, NavigationContainer } from "@react-navigation/native";
import type { Theme } from "@react-navigation/native";
import { useMemo } from "react";
import { LoadingState } from "../components/LoadingState";
import { useAuth } from "../features/auth/useAuth";
import { useTheme } from "../theme";
import { AuthStack } from "./AuthStack";
import { MainTabs } from "./MainTabs";

export function RootNavigator() {
  const { status } = useAuth();
  const { colors, isDark } = useTheme();

  const navigationTheme = useMemo<Theme>(
    () => ({
      ...DefaultTheme,
      dark: isDark,
      colors: {
        ...DefaultTheme.colors,
        primary: colors.brand[600],
        background: colors.neutral.background,
        card: colors.neutral.surface,
        text: colors.neutral.textPrimary,
        border: colors.neutral.border,
        notification: colors.semantic.danger,
      },
    }),
    [colors, isDark],
  );

  if (status === "loading") {
    return <LoadingState message="Restoring your session..." />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {status === "authenticated" ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}

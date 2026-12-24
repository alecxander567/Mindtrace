import { DMSans_400Regular } from "@expo-google-fonts/dm-sans/400Regular";
import { DMSans_500Medium } from "@expo-google-fonts/dm-sans/500Medium";
import { DMSans_600SemiBold } from "@expo-google-fonts/dm-sans/600SemiBold";
import { DMSans_700Bold } from "@expo-google-fonts/dm-sans/700Bold";
import { useFonts } from "expo-font";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { LoadingState } from "./src/components/LoadingState";
import { AlertProvider } from "./src/features/alerts/AlertContext";
import { AuthProvider } from "./src/features/auth/AuthContext";
import { ServerWarmupProvider } from "./src/features/warmup/ServerWarmupProvider";
import { RootNavigator } from "./src/navigation/RootNavigator";
import { ThemeProvider, useTheme } from "./src/theme";

function AppContent() {
  const { isDark } = useTheme();

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <RootNavigator />
    </>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
  });

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        {!fontsLoaded && !fontError ? (
          <LoadingState message="Loading Mindtrace..." />
        ) : (
          <ServerWarmupProvider>
            <AuthProvider>
              <AlertProvider>
                <AppContent />
              </AlertProvider>
            </AuthProvider>
          </ServerWarmupProvider>
        )}
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

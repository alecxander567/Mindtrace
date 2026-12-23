import { StyleSheet, Text, View } from "react-native";
import { Button } from "../components/Button";
import { FilterChips } from "../components/FilterChips";
import { Screen } from "../components/Screen";
import { useAlert } from "../features/alerts/useAlert";
import { useAuth } from "../features/auth/useAuth";
import { createThemedStyles, radius, spacing, typography, useTheme } from "../theme";
import type { ThemePreference } from "../theme";

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export function SettingsScreen() {
  const { user, logout } = useAuth();
  const { runWithFeedback } = useAlert();
  const { preference, setPreference } = useTheme();
  const styles = useStyles();

  async function handleLogout(): Promise<void> {
    await runWithFeedback(() => logout(), {
      loading: "Logging out...",
      success: { title: "Logged out", message: "Your session ended on this device." },
      errorTitle: "Could not log out",
    });
  }

  return (
    <Screen scroll>
      <Text style={styles.title}>Settings</Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Signed in as</Text>
        <Text style={styles.email}>{user?.email ?? "Unknown"}</Text>
      </View>

      <Text style={styles.sectionTitle}>Appearance</Text>
      <FilterChips
        label="Theme"
        options={THEME_OPTIONS}
        selected={preference}
        onSelect={setPreference}
      />

      <Text style={styles.note}>
        Your records are private to your account. AI processing runs on the backend through a
        replaceable provider adapter.
      </Text>

      <Button
        label="Log out"
        variant="secondary"
        onPress={() => void handleLogout()}
      />
    </Screen>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    title: {
      ...typography.title,
      color: colors.neutral.textPrimary,
      marginBottom: spacing.xl,
    },
    card: {
      backgroundColor: colors.neutral.surface,
      borderWidth: 1,
      borderColor: colors.neutral.border,
      borderRadius: radius.lg,
      padding: spacing.lg,
      marginBottom: spacing.xl,
    },
    cardLabel: {
      ...typography.caption,
      color: colors.neutral.textSecondary,
      textTransform: "uppercase",
      letterSpacing: 0.6,
      marginBottom: spacing.xs,
    },
    email: {
      ...typography.heading,
      color: colors.neutral.textPrimary,
    },
    sectionTitle: {
      ...typography.label,
      color: colors.neutral.textSecondary,
      marginBottom: spacing.sm,
    },
    note: {
      ...typography.body,
      fontSize: 14,
      lineHeight: 21,
      color: colors.neutral.textSecondary,
      marginTop: spacing.lg,
      marginBottom: spacing.xl,
    },
  }),
);

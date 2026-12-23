import { StyleSheet, Text, View } from "react-native";
import { Button } from "../components/Button";
import { Screen } from "../components/Screen";
import { useAlert } from "../features/alerts/useAlert";
import { useAuth } from "../features/auth/useAuth";
import { colors, radius, spacing, typography } from "../theme";

export function SettingsScreen() {
  const { user, logout } = useAuth();
  const { runWithFeedback } = useAlert();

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

      <Text style={styles.sectionTitle}>Privacy</Text>
      <View style={styles.list}>
        <Row label="Export my data" detail="Coming soon" />
        <View style={styles.divider} />
        <Row label="Delete my account" detail="Coming soon" />
      </View>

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

function Row({ label, detail }: { label: string; detail: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowDetail}>{detail}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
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
  list: {
    backgroundColor: colors.neutral.surface,
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: radius.lg,
    marginBottom: spacing.xl,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing.lg,
    gap: spacing.md,
  },
  rowLabel: {
    ...typography.body,
    color: colors.neutral.textPrimary,
  },
  rowDetail: {
    ...typography.caption,
    color: colors.neutral.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.neutral.border,
    marginHorizontal: spacing.lg,
  },
  note: {
    ...typography.body,
    fontSize: 14,
    lineHeight: 21,
    color: colors.neutral.textSecondary,
    marginBottom: spacing.xl,
  },
});

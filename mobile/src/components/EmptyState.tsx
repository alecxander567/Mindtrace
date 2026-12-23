import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { createThemedStyles, radius, spacing, typography } from "../theme";

interface EmptyStateProps {
  title: string;
  message: string;
  action?: ReactNode;
  icon?: ReactNode;
}

export function EmptyState({ title, message, action, icon }: EmptyStateProps) {
  const styles = useStyles();

  return (
    <View style={styles.container}>
      <View style={[styles.mark, icon ? styles.markWithIcon : null]}>{icon}</View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: spacing.xl,
    },
    mark: {
      width: 56,
      height: 56,
      borderRadius: radius.pill,
      backgroundColor: colors.brand[200],
      marginBottom: spacing.lg,
    },
    markWithIcon: {
      alignItems: "center",
      justifyContent: "center",
    },
    title: {
      ...typography.heading,
      color: colors.neutral.textPrimary,
      marginBottom: spacing.sm,
      textAlign: "center",
    },
    message: {
      ...typography.body,
      color: colors.neutral.textSecondary,
      textAlign: "center",
      maxWidth: 320,
    },
    action: {
      marginTop: spacing.xl,
      alignSelf: "stretch",
    },
  }),
);

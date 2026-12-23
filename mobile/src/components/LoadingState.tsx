import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { createThemedStyles, spacing, typography, useTheme } from "../theme";

export function LoadingState({ message = "Loading..." }: { message?: string }) {
  const { colors } = useTheme();
  const styles = useStyles();

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.brand[600]} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.neutral.background,
      padding: spacing.xl,
    },
    text: {
      ...typography.body,
      color: colors.neutral.textSecondary,
      marginTop: spacing.md,
      textAlign: "center",
    },
  }),
);

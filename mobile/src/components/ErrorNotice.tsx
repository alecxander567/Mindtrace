import { StyleSheet, Text, View } from "react-native";
import { createThemedStyles, radius, spacing, typography } from "../theme";

export function ErrorNotice({ message }: { message: string }) {
  const styles = useStyles();

  return (
    <View accessibilityRole="alert" style={styles.container}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    container: {
      borderWidth: 1,
      borderColor: colors.semantic.danger,
      backgroundColor: colors.neutral.surface,
      borderRadius: radius.md,
      padding: spacing.md,
      marginBottom: spacing.lg,
    },
    text: {
      ...typography.body,
      color: colors.semantic.danger,
    },
  }),
);

import { Pressable, StyleSheet, Text } from "react-native";
import { colors, spacing, typography } from "../theme";

export function BackLink({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={8}
      style={styles.container}
    >
      <Text style={styles.text}>← Back</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "flex-start",
    marginBottom: spacing.lg,
  },
  text: {
    ...typography.label,
    color: colors.brand[700],
    paddingVertical: spacing.xs,
  },
});

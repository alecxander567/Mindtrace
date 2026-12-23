import { Pressable, StyleSheet, Text } from "react-native";
import { createThemedStyles, spacing, typography } from "../theme";

export function BackLink({ onPress }: { onPress: () => void }) {
  const styles = useStyles();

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

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    container: {
      alignSelf: "flex-start",
      marginBottom: spacing.lg,
    },
    text: {
      ...typography.label,
      color: colors.accentText,
      paddingVertical: spacing.xs,
    },
  }),
);

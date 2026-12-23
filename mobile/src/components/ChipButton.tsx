import { Pressable, StyleSheet, Text } from "react-native";
import { createThemedStyles, radius, spacing, typography } from "../theme";

interface ChipButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

export function ChipButton({ label, onPress, disabled = false }: ChipButtonProps) {
  const styles = useStyles();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    container: {
      alignSelf: "flex-start",
      backgroundColor: colors.brand[200],
      borderRadius: radius.pill,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    pressed: {
      opacity: 0.8,
    },
    disabled: {
      opacity: 0.5,
    },
    label: {
      ...typography.label,
      color: colors.brand[800],
    },
  }),
);

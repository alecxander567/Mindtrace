import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import type { PressableProps } from "react-native";
import { createThemedStyles, radius, spacing, typography, useTheme } from "../theme";

type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive";

interface ButtonProps extends Omit<PressableProps, "children" | "style"> {
  label: string;
  variant?: ButtonVariant;
  loading?: boolean;
}

export function Button({
  label,
  variant = "primary",
  loading = false,
  disabled,
  ...rest
}: ButtonProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const isDisabled = disabled === true || loading;

  const containerStyles = {
    primary: styles.primary,
    secondary: styles.secondary,
    ghost: styles.ghost,
    destructive: styles.destructive,
  } as const;
  const labelStyles = {
    primary: styles.primaryLabel,
    secondary: styles.secondaryLabel,
    ghost: styles.ghostLabel,
    destructive: styles.destructiveLabel,
  } as const;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      {...rest}
      style={({ pressed }) => [
        styles.base,
        containerStyles[variant],
        pressed && styles.pressed,
        isDisabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={
            variant === "primary" || variant === "destructive"
              ? colors.white
              : colors.brand[600]
          }
        />
      ) : (
        <Text style={[styles.label, labelStyles[variant]]}>{label}</Text>
      )}
    </Pressable>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    base: {
      minHeight: 52,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderRadius: radius.pill,
      alignItems: "center",
      justifyContent: "center",
    },
    primary: {
      backgroundColor: colors.brand[600],
    },
    secondary: {
      backgroundColor: colors.brand[200],
    },
    ghost: {
      backgroundColor: "transparent",
    },
    destructive: {
      backgroundColor: colors.semantic.danger,
    },
    pressed: {
      opacity: 0.85,
    },
    disabled: {
      opacity: 0.5,
    },
    label: {
      ...typography.label,
      fontSize: 16,
    },
    primaryLabel: {
      color: colors.white,
    },
    secondaryLabel: {
      color: colors.brand[800],
    },
    ghostLabel: {
      color: colors.accentText,
    },
    destructiveLabel: {
      color: colors.white,
    },
  }),
);

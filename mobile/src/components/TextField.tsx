import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import type { TextInputProps, ViewInstance } from "react-native";
import {
  createThemedStyles,
  fontFamily,
  radius,
  spacing,
  typography,
  useTheme,
} from "../theme";
import { useScrollIntoView } from "./ScrollIntoViewContext";

interface TextFieldProps extends TextInputProps {
  label?: string;
  error?: string;
}

export function TextField({
  label,
  error,
  style,
  secureTextEntry = false,
  onChangeText,
  ...rest
}: TextFieldProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [focused, setFocused] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const containerRef = useRef<ViewInstance>(null);
  const focusedRef = useRef(false);
  const scrollIntoView = useScrollIntoView();

  return (
    <View ref={containerRef} style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View
        style={[
          styles.inputRow,
          focused && styles.focused,
          error ? styles.inputError : null,
        ]}
      >
        <TextInput
          placeholderTextColor={colors.neutral.textSecondary}
          {...rest}
          secureTextEntry={secureTextEntry && !passwordVisible}
          onChangeText={(text) => {
            onChangeText?.(text);
            // Auto-scroll only while the user is actually typing in this box.
            if (focusedRef.current) {
              scrollIntoView(containerRef.current);
            }
          }}
          onFocus={(event) => {
            setFocused(true);
            focusedRef.current = true;
            rest.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            focusedRef.current = false;
            rest.onBlur?.(event);
          }}
          onContentSizeChange={(event) => {
            // Multiline growth while typing; never on mount (not focused yet).
            if (rest.multiline && focusedRef.current) {
              scrollIntoView(containerRef.current);
            }
            rest.onContentSizeChange?.(event);
          }}
          style={[styles.input, style]}
        />
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={passwordVisible ? "Hide password" : "Show password"}
            accessibilityState={{ selected: passwordVisible }}
            onPress={() => {
              setPasswordVisible((visible) => !visible);
            }}
            hitSlop={8}
            style={styles.iconButton}
          >
            <Ionicons
              name={passwordVisible ? "eye-off-outline" : "eye-outline"}
              size={22}
              color={colors.neutral.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    container: {
      marginBottom: spacing.lg,
    },
    label: {
      ...typography.label,
      color: colors.neutral.textSecondary,
      marginBottom: spacing.xs,
    },
    inputRow: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.neutral.surface,
      borderWidth: 1,
      borderColor: colors.neutral.border,
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
    },
    input: {
      flex: 1,
      paddingVertical: spacing.md,
      minHeight: 48,
      color: colors.neutral.textPrimary,
      fontFamily: fontFamily.regular,
      fontSize: 16,
    },
    focused: {
      borderColor: colors.brand[600],
    },
    inputError: {
      borderColor: colors.semantic.danger,
    },
    iconButton: {
      paddingLeft: spacing.sm,
      paddingVertical: spacing.sm,
    },
    error: {
      ...typography.caption,
      color: colors.semantic.danger,
      marginTop: spacing.xs,
    },
  }),
);

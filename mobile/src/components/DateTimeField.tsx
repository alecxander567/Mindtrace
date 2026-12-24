import DateTimePicker from "@react-native-community/datetimepicker";
import type { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import type { ViewInstance } from "react-native";
import { createThemedStyles, radius, spacing, typography, useTheme } from "../theme";
import { formatDateLabel, formatTimeLabel } from "../utils/date";
import { Button } from "./Button";
import { useScrollIntoView } from "./ScrollIntoViewContext";

type PickerMode = "date" | "time";

interface DateTimeFieldProps {
  label: string;
  value: Date;
  onChange: (value: Date) => void;
  error?: string;
}

/**
 * Date and time selection through the native pickers instead of free text.
 * The library ships inside Expo Go, so no development build is required.
 */
export function DateTimeField({ label, value, onChange, error }: DateTimeFieldProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [mode, setMode] = useState<PickerMode | null>(null);
  const containerRef = useRef<ViewInstance>(null);
  const scrollIntoView = useScrollIntoView();

  function handleChange(event: DateTimePickerEvent, selected?: Date): void {
    // Android shows a dialog that closes itself; iOS renders inline.
    if (Platform.OS === "android") {
      setMode(null);
    }

    if (event.type !== "set" || !selected || !mode) {
      return;
    }

    const next = new Date(value);
    if (mode === "date") {
      next.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
    } else {
      next.setHours(selected.getHours(), selected.getMinutes(), 0, 0);
    }
    onChange(next);
  }

  return (
    <View ref={containerRef} style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Pick the date"
          onPress={() => {
            scrollIntoView(containerRef.current);
            setMode("date");
          }}
          style={[styles.field, styles.dateField, error ? styles.fieldError : null]}
        >
          <Text style={styles.value}>{formatDateLabel(value)}</Text>
          <Ionicons
            name="calendar-outline"
            size={18}
            color={colors.neutral.textSecondary}
          />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Pick the time"
          onPress={() => {
            scrollIntoView(containerRef.current);
            setMode("time");
          }}
          style={[styles.field, styles.timeField, error ? styles.fieldError : null]}
        >
          <Text style={styles.value}>{formatTimeLabel(value)}</Text>
          <Ionicons name="time-outline" size={18} color={colors.neutral.textSecondary} />
        </Pressable>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {mode ? (
        <View style={styles.picker}>
          <DateTimePicker
            value={value}
            mode={mode}
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={handleChange}
          />
          {Platform.OS === "ios" ? (
            <Button label="Done" variant="secondary" onPress={() => setMode(null)} />
          ) : null}
        </View>
      ) : null}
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
    row: {
      flexDirection: "row",
      gap: spacing.sm,
    },
    field: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.sm,
      minHeight: 48,
      backgroundColor: colors.neutral.surface,
      borderWidth: 1,
      borderColor: colors.neutral.border,
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
    },
    dateField: {
      flex: 2,
    },
    timeField: {
      flex: 1,
    },
    fieldError: {
      borderColor: colors.semantic.danger,
    },
    value: {
      ...typography.body,
      color: colors.neutral.textPrimary,
    },
    error: {
      ...typography.caption,
      color: colors.semantic.danger,
      marginTop: spacing.xs,
    },
    picker: {
      marginTop: spacing.md,
    },
  }),
);

import { Pressable, StyleSheet, Text, View } from "react-native";
import { createThemedStyles, radius, spacing, typography } from "../theme";

interface FilterOption<T extends string> {
  value: T;
  label: string;
}

interface FilterChipsProps<T extends string> {
  label: string;
  options: readonly FilterOption<T>[];
  selected: T;
  onSelect: (value: T) => void;
}

/** Single-select chips used for timeline filters. */
export function FilterChips<T extends string>({
  label,
  options,
  selected,
  onSelect,
}: FilterChipsProps<T>) {
  const styles = useStyles();

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {options.map((option) => {
          const isSelected = option.value === selected;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelect(option.value)}
              style={[styles.chip, isSelected && styles.chipSelected]}
            >
              <Text style={[styles.chipLabel, isSelected && styles.chipLabelSelected]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    container: {
      marginBottom: spacing.md,
    },
    label: {
      ...typography.caption,
      color: colors.neutral.textSecondary,
      textTransform: "uppercase",
      letterSpacing: 0.6,
      marginBottom: spacing.xs,
    },
    row: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
    },
    chip: {
      borderWidth: 1,
      borderColor: colors.neutral.border,
      backgroundColor: colors.neutral.surface,
      borderRadius: radius.pill,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    chipSelected: {
      backgroundColor: colors.brand[100],
      borderColor: colors.brand[500],
    },
    chipLabel: {
      ...typography.label,
      color: colors.neutral.textSecondary,
    },
    chipLabelSelected: {
      color: colors.brand[800],
    },
  }),
);

import { Ionicons } from "@expo/vector-icons";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { createThemedStyles, radius, spacing, typography, useTheme } from "../theme";
import { Button } from "./Button";

export type AlertTone = "success" | "error" | "info";

interface AlertModalProps {
  visible: boolean;
  title: string;
  message: string;
  tone?: AlertTone;
  onClose: () => void;
}

/** Centered, single-button alert used for noticeable success/error feedback. */
export function AlertModal({
  visible,
  title,
  message,
  tone = "info",
  onClose,
}: AlertModalProps) {
  const { colors } = useTheme();
  const styles = useStyles();

  const toneMeta = {
    success: { icon: "checkmark-circle" as const, color: colors.semantic.success },
    error: { icon: "alert-circle" as const, color: colors.semantic.danger },
    info: { icon: "information-circle" as const, color: colors.semantic.info },
  }[tone];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityLabel="Dismiss alert"
          onPress={onClose}
        />
        <View style={styles.dialog} accessibilityViewIsModal>
          <Ionicons
            name={toneMeta.icon}
            size={40}
            color={toneMeta.color}
            style={styles.icon}
          />
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.action}>
            <Button label="OK" onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      justifyContent: "center",
      padding: spacing.xl,
      backgroundColor: "rgba(31, 20, 41, 0.45)",
    },
    dialog: {
      backgroundColor: colors.neutral.surface,
      borderWidth: 1,
      borderColor: colors.neutral.border,
      borderRadius: radius.lg,
      padding: spacing.xl,
      alignItems: "center",
    },
    icon: {
      marginBottom: spacing.sm,
    },
    title: {
      ...typography.heading,
      color: colors.neutral.textPrimary,
      textAlign: "center",
      marginBottom: spacing.sm,
    },
    message: {
      ...typography.body,
      color: colors.neutral.textSecondary,
      textAlign: "center",
      marginBottom: spacing.xl,
    },
    action: {
      alignSelf: "stretch",
    },
  }),
);

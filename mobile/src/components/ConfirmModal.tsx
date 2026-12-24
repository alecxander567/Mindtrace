import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { createThemedStyles, radius, spacing, typography } from "../theme";
import { Button } from "./Button";

interface ConfirmModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const styles = useStyles();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        if (!busy) {
          onCancel();
        }
      }}
    >
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityLabel="Dismiss dialog"
          disabled={busy}
          onPress={onCancel}
        />
        <View style={styles.dialog} accessibilityViewIsModal>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.actions}>
            <View style={styles.action}>
              <Button
                label={cancelLabel}
                variant="secondary"
                disabled={busy}
                onPress={onCancel}
              />
            </View>
            <View style={styles.action}>
              <Button
                label={confirmLabel}
                variant={destructive ? "destructive" : "primary"}
                loading={busy}
                onPress={onConfirm}
              />
            </View>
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
    },
    title: {
      ...typography.heading,
      color: colors.neutral.textPrimary,
      marginBottom: spacing.sm,
    },
    message: {
      ...typography.body,
      color: colors.neutral.textSecondary,
      marginBottom: spacing.xl,
    },
    actions: {
      flexDirection: "column",
      gap: spacing.md,
    },
    action: {
      width: "100%",
    },
  }),
);

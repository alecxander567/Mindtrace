import { ActivityIndicator, Modal, StyleSheet, Text, View } from "react-native";
import { createThemedStyles, radius, spacing, typography, useTheme } from "../theme";

interface LoadingModalProps {
  visible: boolean;
  message?: string;
}

/**
 * Centered blocking spinner for longer actions such as AI analysis. The
 * action's button stays disabled instead of showing its own spinner.
 */
export function LoadingModal({ visible, message = "Working..." }: LoadingModalProps) {
  const { colors } = useTheme();
  const styles = useStyles();

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.backdrop}>
        <View
          style={styles.dialog}
          accessibilityViewIsModal
          accessibilityRole="progressbar"
          accessibilityLabel={message}
        >
          <ActivityIndicator size="large" color={colors.brand[600]} />
          <Text style={styles.message}>{message}</Text>
        </View>
      </View>
    </Modal>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: spacing.xl,
      backgroundColor: "rgba(31, 20, 41, 0.45)",
    },
    dialog: {
      minWidth: 220,
      alignItems: "center",
      backgroundColor: colors.neutral.surface,
      borderWidth: 1,
      borderColor: colors.neutral.border,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.xl,
    },
    message: {
      ...typography.body,
      color: colors.neutral.textSecondary,
      textAlign: "center",
      marginTop: spacing.md,
    },
  }),
);

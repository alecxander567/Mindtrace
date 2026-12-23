import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { StyleSheet, Text, View } from "react-native";
import { Button } from "../components/Button";
import { Logo } from "../components/Logo";
import { Screen } from "../components/Screen";
import type { AuthStackParamList } from "../navigation/types";
import { createThemedStyles, radius, spacing, typography } from "../theme";

type Props = NativeStackScreenProps<AuthStackParamList, "Onboarding">;

export function OnboardingScreen({ navigation }: Props) {
  const styles = useStyles();

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <View style={styles.logo}>
          <Logo size={64} />
        </View>
        <Text style={styles.brand}>
          Mind<Text style={styles.brandLight}>trace</Text>
        </Text>
        <Text style={styles.tagline}>Private reflection for interpersonal patterns.</Text>
      </View>

      <Text style={styles.title}>Notice more. Assume less.</Text>
      <Text style={styles.body}>
        Record what happened in your own words, weigh more than one explanation, and see whether
        something is isolated or recurring.
      </Text>

      <View style={styles.points}>
        <Point text="Private profiles and notes" />
        <Point text="Observations kept separate from interpretations" />
        <Point text="Alternative explanations, not verdicts" />
      </View>

      <View style={styles.disclaimer}>
        <Text style={styles.disclaimerTitle}>What this is not</Text>
        <Text style={styles.disclaimerText}>
          Mindtrace does not diagnose anyone, read minds, or prove intent. It is a reflection aid,
          not professional advice.
        </Text>
      </View>

      <View style={styles.actions}>
        <Button label="Create account" onPress={() => navigation.navigate("Register")} />
        <Button
          label="I already have an account"
          variant="ghost"
          onPress={() => navigation.navigate("Login")}
        />
      </View>
    </Screen>
  );
}

function Point({ text }: { text: string }) {
  const styles = useStyles();

  return (
    <View style={styles.point}>
      <View style={styles.dot} />
      <Text style={styles.pointText}>{text}</Text>
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    hero: {
      marginBottom: spacing.xl,
    },
    logo: {
      marginBottom: spacing.md,
    },
    brand: {
      ...typography.display,
      color: colors.accentText,
    },
    brandLight: {
      color: "#C8B6FF",
    },
    tagline: {
      ...typography.body,
      color: colors.neutral.textSecondary,
      marginTop: spacing.xs,
    },
    title: {
      ...typography.title,
      color: colors.neutral.textPrimary,
      marginBottom: spacing.sm,
    },
    body: {
      ...typography.body,
      color: colors.neutral.textSecondary,
      marginBottom: spacing.xl,
    },
    points: {
      gap: spacing.md,
      marginBottom: spacing.xl,
    },
    point: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: radius.pill,
      backgroundColor: colors.brand[500],
    },
    pointText: {
      ...typography.body,
      color: colors.neutral.textPrimary,
      flex: 1,
    },
    disclaimer: {
      backgroundColor: colors.neutral.surfaceMuted,
      borderWidth: 1,
      borderColor: colors.neutral.border,
      borderRadius: radius.lg,
      padding: spacing.lg,
      marginBottom: spacing.xl,
    },
    disclaimerTitle: {
      ...typography.label,
      color: colors.neutral.textPrimary,
      marginBottom: spacing.xs,
    },
    disclaimerText: {
      ...typography.body,
      fontSize: 14,
      lineHeight: 21,
      color: colors.neutral.textSecondary,
    },
    actions: {
      gap: spacing.md,
      marginTop: spacing.sm,
    },
  }),
);

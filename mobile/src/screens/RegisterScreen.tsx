import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { BackLink } from "../components/BackLink";
import { Button } from "../components/Button";
import { Screen } from "../components/Screen";
import { TextField } from "../components/TextField";
import { useAlert } from "../features/alerts/useAlert";
import { useAuth } from "../features/auth/useAuth";
import type { AuthStackParamList } from "../navigation/types";
import { createThemedStyles, spacing, typography } from "../theme";
import { hasErrors, validateRegister } from "../utils/validation";
import type { RegisterErrors } from "../utils/validation";

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

export function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const { runWithFeedback } = useAlert();
  const styles = useStyles();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<RegisterErrors>({});

  async function handleSubmit(): Promise<void> {
    const nextErrors = validateRegister({ email, password, confirmPassword });
    setFieldErrors(nextErrors);

    if (hasErrors(nextErrors)) {
      return;
    }

    await runWithFeedback(() => register(email.trim(), password), {
      loading: "Creating account...",
      success: { title: "Account created", message: "Your private records are ready." },
      errorTitle: "Could not create the account",
    });
  }

  return (
    <Screen scroll>
      <BackLink onPress={() => navigation.goBack()} />
      <Text style={styles.title}>Create your account</Text>
      <Text style={styles.subtitle}>
        Records are private to you. Use an alias for other people, never their real details.
      </Text>

      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        error={fieldErrors.email}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        placeholder="you@example.com"
        returnKeyType="next"
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        error={fieldErrors.password}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        placeholder="At least 10 characters"
        returnKeyType="next"
      />
      <TextField
        label="Confirm password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        error={fieldErrors.confirmPassword}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        placeholder="Enter it again"
        returnKeyType="go"
        onSubmitEditing={() => void handleSubmit()}
      />

      <Button label="Create account" onPress={() => void handleSubmit()} />
      <Button
        label="Already registered? Sign in"
        variant="ghost"
        onPress={() => navigation.navigate("Login")}
      />
    </Screen>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    title: {
      ...typography.title,
      color: colors.neutral.textPrimary,
      marginBottom: spacing.xs,
    },
    subtitle: {
      ...typography.body,
      color: colors.neutral.textSecondary,
      marginBottom: spacing.xl,
    },
  }),
);

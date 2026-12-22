import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { BackLink } from "../components/BackLink";
import { Button } from "../components/Button";
import { ErrorNotice } from "../components/ErrorNotice";
import { Screen } from "../components/Screen";
import { TextField } from "../components/TextField";
import { useAuth } from "../features/auth/useAuth";
import type { AuthStackParamList } from "../navigation/types";
import { colors, spacing, typography } from "../theme";
import { hasErrors, validateRegister } from "../utils/validation";
import type { RegisterErrors } from "../utils/validation";

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

export function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<RegisterErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(): Promise<void> {
    const nextErrors = validateRegister({ email, password, confirmPassword });
    setFieldErrors(nextErrors);
    setError(null);

    if (hasErrors(nextErrors)) {
      return;
    }

    setSubmitting(true);
    try {
      await register(email.trim(), password);
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Could not create the account.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen scroll>
      <BackLink onPress={() => navigation.goBack()} />
      <Text style={styles.title}>Create your account</Text>
      <Text style={styles.subtitle}>
        Records are private to you. Use an alias for other people, never their real details.
      </Text>

      {error ? <ErrorNotice message={error} /> : null}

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

      <Button
        label="Create account"
        loading={submitting}
        onPress={() => void handleSubmit()}
      />
      <Button
        label="Already registered? Sign in"
        variant="ghost"
        onPress={() => navigation.navigate("Login")}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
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
});

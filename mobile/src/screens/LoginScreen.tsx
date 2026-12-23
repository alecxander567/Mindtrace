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
import { hasErrors, validateLogin } from "../utils/validation";
import type { LoginErrors } from "../utils/validation";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const { login } = useAuth();
  const { runWithFeedback } = useAlert();
  const styles = useStyles();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<LoginErrors>({});

  async function handleSubmit(): Promise<void> {
    const nextErrors = validateLogin({ email, password });
    setFieldErrors(nextErrors);

    if (hasErrors(nextErrors)) {
      return;
    }

    await runWithFeedback(() => login(email.trim(), password), {
      loading: "Signing in...",
      success: { title: "Signed in", message: "Welcome back." },
      errorTitle: "Could not sign in",
    });
  }

  return (
    <Screen scroll>
      <BackLink onPress={() => navigation.goBack()} />
      <Text style={styles.title}>Welcome back</Text>
      <Text style={styles.subtitle}>Sign in to continue your records.</Text>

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
        autoComplete="current-password"
        textContentType="password"
        placeholder="Your password"
        returnKeyType="go"
        onSubmitEditing={() => void handleSubmit()}
      />

      <Button label="Sign in" onPress={() => void handleSubmit()} />
      <Button
        label="Need an account? Create one"
        variant="ghost"
        onPress={() => navigation.navigate("Register")}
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

import * as SecureStore from "expo-secure-store";
import type { AuthTokens } from "../types/auth";
import { authTokensSchema } from "../api/schemas";

const SESSION_KEY = "mindtrace.session";

export async function loadSession(): Promise<AuthTokens | null> {
  const raw = await SecureStore.getItemAsync(SESSION_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = authTokensSchema.safeParse(JSON.parse(raw) as unknown);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function saveSession(tokens: AuthTokens): Promise<void> {
  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(tokens));
}

export async function clearSession(): Promise<void> {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}

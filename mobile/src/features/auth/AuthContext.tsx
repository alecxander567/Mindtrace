import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import type { PropsWithChildren } from "react";
import {
  getMe,
  login as loginRequest,
  logout as logoutRequest,
  refreshTokens,
  register as registerRequest,
} from "../../api/auth.api";
import { ApiError } from "../../api/client";
import type { AuthResult, AuthTokens, PublicUser } from "../../types/auth";
import { clearSession, loadSession, saveSession } from "../../utils/storage";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export interface AuthContextValue {
  status: AuthStatus;
  user: PublicUser | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Runs an authenticated call, refreshing the access token once on 401. */
  withAuth: <T>(call: (accessToken: string) => Promise<T>) => Promise<T>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<PublicUser | null>(null);
  const [tokens, setTokens] = useState<AuthTokens | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function restoreSession(): Promise<void> {
      try {
        const stored = await loadSession();

        if (!stored) {
          if (!cancelled) {
            setStatus("unauthenticated");
          }
          return;
        }

        const refreshed = await refreshTokens(stored.refreshToken);
        const currentUser = await getMe(refreshed.accessToken);
        await saveSession(refreshed);

        if (!cancelled) {
          setTokens(refreshed);
          setUser(currentUser);
          setStatus("authenticated");
        }
      } catch {
        await clearSession();
        if (!cancelled) {
          setTokens(null);
          setUser(null);
          setStatus("unauthenticated");
        }
      }
    }

    void restoreSession();

    return () => {
      cancelled = true;
    };
  }, []);

  const applyAuth = useCallback(async (result: AuthResult): Promise<void> => {
    await saveSession(result.tokens);
    setTokens(result.tokens);
    setUser(result.user);
    setStatus("authenticated");
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<void> => {
      await applyAuth(await loginRequest(email, password));
    },
    [applyAuth],
  );

  const register = useCallback(
    async (email: string, password: string): Promise<void> => {
      await applyAuth(await registerRequest(email, password));
    },
    [applyAuth],
  );

  const logout = useCallback(async (): Promise<void> => {
    const current = tokens;
    try {
      if (current) {
        await logoutRequest(current.refreshToken);
      }
    } catch {
      // Local sign-out still applies when the server is unreachable.
    }

    await clearSession();
    setTokens(null);
    setUser(null);
    setStatus("unauthenticated");
  }, [tokens]);

  const withAuth = useCallback(
    async function withAuthCall<T>(
      call: (accessToken: string) => Promise<T>,
    ): Promise<T> {
      const current = tokens;
      if (!current) {
        throw new ApiError(401, "UNAUTHORIZED", "Your session has expired. Sign in again.");
      }

      try {
        return await call(current.accessToken);
      } catch (error) {
        if (!(error instanceof ApiError) || error.status !== 401) {
          throw error;
        }

        try {
          const refreshed = await refreshTokens(current.refreshToken);
          const currentUser = await getMe(refreshed.accessToken);
          await saveSession(refreshed);
          setTokens(refreshed);
          setUser(currentUser);
          return await call(refreshed.accessToken);
        } catch {
          await clearSession();
          setTokens(null);
          setUser(null);
          setStatus("unauthenticated");
          throw new ApiError(401, "UNAUTHORIZED", "Your session has expired. Sign in again.");
        }
      }
    },
    [tokens],
  );

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, login, register, logout, withAuth }),
    [status, user, login, register, logout, withAuth],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

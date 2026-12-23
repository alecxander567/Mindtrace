import { createContext, useCallback, useMemo, useState } from "react";
import type { PropsWithChildren } from "react";
import { AlertModal } from "../../components/AlertModal";
import type { AlertTone } from "../../components/AlertModal";
import { LoadingModal } from "../../components/LoadingModal";

export interface AlertOptions {
  title: string;
  message: string;
  tone?: AlertTone;
}

export interface ActionFeedbackOptions {
  /** Shown in the blocking loading modal while the action runs. */
  loading: string;
  /** Shown in the alert modal when the action succeeds. */
  success?: AlertOptions;
  /** Alert title when the action fails; the error message is appended. */
  errorTitle?: string;
}

export type ActionFeedbackResult<T> = { ok: true; value: T } | { ok: false };

export interface AlertContextValue {
  /** Shows a centered alert; used for the outcome of user actions. */
  showAlert: (options: AlertOptions) => void;
  /**
   * Runs an action behind a blocking loading modal, then shows a success or
   * error alert. Every action that needs feedback should go through this so
   * the spinner always appears before the outcome.
   */
  runWithFeedback: <T>(
    task: () => Promise<T>,
    options: ActionFeedbackOptions,
  ) => Promise<ActionFeedbackResult<T>>;
}

export const AlertContext = createContext<AlertContextValue | null>(null);

export function AlertProvider({ children }: PropsWithChildren) {
  const [alert, setAlert] = useState<AlertOptions | null>(null);
  const [loadingMessage, setLoadingMessage] = useState<string | null>(null);

  const showAlert = useCallback((options: AlertOptions): void => {
    setAlert(options);
  }, []);

  const closeAlert = useCallback((): void => {
    setAlert(null);
  }, []);

  const runWithFeedback = useCallback(
    async function run<T>(
      task: () => Promise<T>,
      options: ActionFeedbackOptions,
    ): Promise<ActionFeedbackResult<T>> {
      setLoadingMessage(options.loading);
      try {
        const value = await task();
        if (options.success) {
          setAlert({ ...options.success, tone: "success" });
        }
        return { ok: true, value };
      } catch (error) {
        setAlert({
          title: options.errorTitle ?? "Something went wrong",
          message:
            error instanceof Error ? error.message : "The request failed. Try again.",
          tone: "error",
        });
        return { ok: false };
      } finally {
        setLoadingMessage(null);
      }
    },
    [],
  );

  const value = useMemo<AlertContextValue>(
    () => ({ showAlert, runWithFeedback }),
    [showAlert, runWithFeedback],
  );

  return (
    <AlertContext.Provider value={value}>
      {children}
      <LoadingModal visible={loadingMessage !== null} message={loadingMessage ?? undefined} />
      <AlertModal
        visible={alert !== null}
        title={alert?.title ?? ""}
        message={alert?.message ?? ""}
        tone={alert?.tone}
        onClose={closeAlert}
      />
    </AlertContext.Provider>
  );
}

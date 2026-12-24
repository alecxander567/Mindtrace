export type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  accessToken?: string;
}

interface ErrorEnvelope {
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
}

export interface ApiEnvelope<T> {
  data: T;
  meta?: unknown;
}

/**
 * Public API address. Configure EXPO_PUBLIC_API_BASE_URL in the mobile
 * environment; on a physical device use the computer's LAN IP, not localhost.
 */
const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:5000/api/v1"
).replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Server warm-up for the free-tier host, which sleeps after inactivity. When
 * the last successful contact is stale, requests first show the wake-up
 * overlay (see ServerWarmupProvider) and ping the liveness endpoint until the
 * server is awake; only then does the real request run.
 */
const WARMUP_STALE_MS = 10 * 60 * 1000;
const HEALTH_PING_TIMEOUT_MS = 30_000;
const WARMUP_BUDGET_MS = 120_000;
const WARMUP_RETRY_DELAY_MS = 3_000;

let lastServerContactAt = 0;
let warming = false;
let warmupInFlight: Promise<boolean> | null = null;
const warmingListeners = new Set<(value: boolean) => void>();

export function subscribeServerWarming(listener: (value: boolean) => void): () => void {
  warmingListeners.add(listener);
  return () => {
    warmingListeners.delete(listener);
  };
}

export function getServerWarming(): boolean {
  return warming;
}

function setServerWarming(value: boolean): void {
  if (warming === value) {
    return;
  }
  warming = value;
  for (const listener of warmingListeners) {
    listener(value);
  }
}

/** Records that the server responded, so it counts as awake from now on. */
export function markServerContacted(): void {
  lastServerContactAt = Date.now();
}

export function serverLikelyAsleep(): boolean {
  return Date.now() - lastServerContactAt >= WARMUP_STALE_MS;
}

async function pingServerOnce(): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), HEALTH_PING_TIMEOUT_MS);
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    // Any HTTP response proves the instance is awake.
    markServerContacted();
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Ensures the backend is awake before a real request runs. Concurrent
 * callers share one warm-up. Resolves false when the server stays unreachable
 * within the budget; callers then proceed and surface the normal network
 * error from the real request.
 */
export function ensureServerAwake(): Promise<boolean> {
  if (!serverLikelyAsleep()) {
    return Promise.resolve(true);
  }
  if (!warmupInFlight) {
    warmupInFlight = (async (): Promise<boolean> => {
      setServerWarming(true);
      const deadline = Date.now() + WARMUP_BUDGET_MS;
      try {
        for (;;) {
          if (await pingServerOnce()) {
            return true;
          }
          if (Date.now() >= deadline) {
            return false;
          }
          await new Promise((resolve) => setTimeout(resolve, WARMUP_RETRY_DELAY_MS));
        }
      } finally {
        setServerWarming(false);
        warmupInFlight = null;
      }
    })();
  }
  return warmupInFlight;
}

function isErrorEnvelope(value: unknown): value is ErrorEnvelope {
  return typeof value === "object" && value !== null && "error" in value;
}

export async function apiRequestEnvelope<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiEnvelope<T>> {
  // Wake a sleeping free-tier server first (shows the wake-up overlay while
  // pinging /health), then run the real request.
  await ensureServerAwake();

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? "GET",
      headers: {
        Accept: "application/json",
        ...(options.body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(options.accessToken ? { Authorization: `Bearer ${options.accessToken}` } : {}),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError(
      0,
      "NETWORK_ERROR",
      "Could not reach the server. Check your connection and the API address.",
    );
  }

  // A received response means the server is awake right now.
  markServerContacted();

  if (response.status === 204) {
    return { data: undefined as T };
  }

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const error = isErrorEnvelope(payload) ? payload.error : undefined;
    throw new ApiError(
      response.status,
      error?.code ?? "UNKNOWN_ERROR",
      error?.message ?? "Something went wrong. Please try again.",
      error?.details,
    );
  }

  if (typeof payload !== "object" || payload === null || !("data" in payload)) {
    throw new ApiError(0, "INVALID_RESPONSE", "The server returned an unexpected response.");
  }

  return {
    data: (payload as { data: T }).data,
    meta: (payload as { meta?: unknown }).meta,
  };
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  return (await apiRequestEnvelope<T>(path, options)).data;
}

export { API_BASE_URL };

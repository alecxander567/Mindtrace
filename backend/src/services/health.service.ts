import { healthRepository } from "../repositories/health.repository.js";
import { ErrorCode } from "../types/error.js";
import { AppError } from "../utils/app-error.js";

export const healthService = {
  liveness() {
    return { status: "ok", timestamp: new Date().toISOString() };
  },

  async readiness() {
    try {
      await healthRepository.pingDatabase();
    } catch {
      throw new AppError(
        503,
        ErrorCode.ServiceUnavailable,
        "The database is unavailable.",
      );
    }

    return {
      status: "ok",
      database: "connected",
      timestamp: new Date().toISOString(),
    };
  },
};

import { Prisma } from "@prisma/client";
import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { logger } from "../config/logger.js";
import { ErrorCode } from "../types/error.js";
import { AppError } from "../utils/app-error.js";
import { getRequestId } from "../utils/request-id.js";

interface HttpErrorLike {
  type?: string;
  status?: number;
}

function isHttpErrorLike(error: unknown): error is HttpErrorLike {
  return typeof error === "object" && error !== null && "type" in error;
}

export const notFoundHandler: RequestHandler = (req, res) => {
  const requestId = getRequestId(req);
  res.status(404).json({
    error: {
      code: ErrorCode.NotFound,
      message: "The requested resource was not found.",
      ...(requestId ? { requestId } : {}),
    },
  });
};

export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  const requestId = getRequestId(req);

  const respond = (status: number, code: ErrorCode, message: string, details?: unknown): void => {
    res.status(status).json({
      error: {
        code,
        message,
        ...(details === undefined ? {} : { details }),
        ...(requestId ? { requestId } : {}),
      },
    });
  };

  if (error instanceof AppError) {
    respond(error.status, error.code, error.message, error.details);
    return;
  }

  if (error instanceof ZodError) {
    respond(
      400,
      ErrorCode.ValidationError,
      "The request contains invalid fields.",
      error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    );
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      respond(409, ErrorCode.Conflict, "A record with this value already exists.");
      return;
    }
    if (error.code === "P2025") {
      respond(404, ErrorCode.NotFound, "The requested resource was not found.");
      return;
    }
  }

  if (isHttpErrorLike(error)) {
    if (error.type === "entity.parse.failed") {
      respond(400, ErrorCode.ValidationError, "The request body is not valid JSON.");
      return;
    }
    if (error.type === "entity.too.large") {
      respond(413, ErrorCode.PayloadTooLarge, "The request body is too large.");
      return;
    }
    if (error.type === "encoding.unsupported" || error.type === "charset.unsupported") {
      respond(415, ErrorCode.UnsupportedMediaType, "The request body encoding is not supported.");
      return;
    }
  }

  logger.error({ err: error, requestId }, "Unhandled error");
  respond(500, ErrorCode.InternalError, "An unexpected error occurred.");
};

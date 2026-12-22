import type { Request } from "express";

/** Reads the request ID assigned by pino-http, if present. */
export function getRequestId(req: Request): string | undefined {
  const id = (req as Request & { id?: string | number }).id;
  return id === undefined ? undefined : String(id);
}

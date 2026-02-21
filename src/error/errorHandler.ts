import type { Request, Response, NextFunction } from "express";
import { ApiError } from "./apiError.js";
import { logger } from "../utils/logger.js";

export function errorMiddleware(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (
    err instanceof SyntaxError &&
    "status" in err &&
    (err as any).status === 400 &&
    "body" in err
  ) {
    return res.status(400).json({
      success: false,
      message: "Malformed JSON payload",
      errors: [],
      data: null,
    });
  }

  const statusCode = err instanceof ApiError ? err.statusCode : (err as any)?.statusCode || 500;

  logger.error("Unhandled error", {
    method: req.method,
    path: req.originalUrl,
    statusCode,
    message: (err as Error)?.message,
    stack: (err as Error)?.stack,
  });

  return res.status(statusCode).json({
    success: false,
    message: err instanceof ApiError ? err.message : "Internal Server Error",
    errors: err instanceof ApiError ? err.errors : [],
    data: null,
  });
}

import type { Request, Response } from "express";
import { logger } from "../utils/logger.js";

export function notFoundMiddleware(req: Request, res: Response) {
  logger.debug("Route not found", {
    method: req.method,
    path: req.originalUrl,
  });

  res.status(404).json({
    success: false,
    message: "Route not found",
  });
}

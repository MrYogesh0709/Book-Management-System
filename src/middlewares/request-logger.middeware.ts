import type { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger.js";

export const requestLogger = (req: Request, _res: Response, next: NextFunction) => {
  req.log = logger.child({
    reqId: req.id,
    method: req.method,
    path: req.path,
  });

  req.log.info("Request started");

  next();
};

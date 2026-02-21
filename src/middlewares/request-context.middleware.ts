import { randomUUID } from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import { requestContext } from "../config/request-context.js";

export function requestContextMiddleware(req: Request, _res: Response, next: NextFunction) {
  const reqId = randomUUID();

  requestContext.run({ reqId }, () => {
    next();
  });
}

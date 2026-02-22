import { randomUUID } from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import { requestContext } from "../config/request-context.js";

export const requestContextMiddleware = (req: Request, _res: Response, next: NextFunction) => {
  const reqId = (req.headers["x-request-id"] as string) || randomUUID();

  requestContext.run(
    {
      reqId,
      method: req.method,
      path: req.originalUrl,
    },
    () => next(),
  );
};

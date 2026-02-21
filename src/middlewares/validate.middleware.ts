import type { NextFunction, Request, Response } from "express";
import { type ZodType, ZodError } from "zod";
import { ApiError } from "../error/apiError.js";
import { logger } from "../utils/logger.js";

export const REQUEST_TARGET = {
  BODY: "body",
  QUERY: "query",
  PARAMS: "params",
} as const;

type RequestTarget = (typeof REQUEST_TARGET)[keyof typeof REQUEST_TARGET];

export const validate = <T extends ZodType>(
  schema: T,
  target: RequestTarget = REQUEST_TARGET.BODY,
) => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = req[target];

      if (!data) {
        throw new ApiError(400, `Missing request ${target}`);
      }

      const parsed = await schema.parseAsync(data);

      //! DO NOT mutate req.query / req.body
      req.validated ??= {};
      req.validated[target] = parsed;

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const formatted = error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        }));

        return next(new ApiError(400, "Validation failed", formatted));
      }

      logger.error("Validation middleware failure", {
        message: (error as Error).message,
        stack: (error as Error).stack,
      });

      next(error);
    }
  };
};

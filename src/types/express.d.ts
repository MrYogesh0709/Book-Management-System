import "express";
import type { Logger } from "winston";

declare global {
  namespace Express {
    interface Request {
      validated?: {
        body?: unknown;
        query?: unknown;
        params?: unknown;
      };
    }
    interface Request {
      id: string;
      log: Logger;
    }
  }
}

export {};

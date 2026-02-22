import type { Request, Response } from "express";
import { BookService } from "./book.service.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { sendRes } from "../../utils/response.js";
import type { GetBooksQuery } from "./book.validation.js";
import { bookLogger } from "./book.logger.js";

export const seedBooks = asyncHandler(async (_req: Request, res: Response) => {
  const result = await BookService.seedMongo();
  return sendRes(res, 200, result, "Seed completed");
});

export const migrateBooks = asyncHandler(async (_req: Request, res: Response) => {
  const result = await BookService.migrateToPostgres();
  return sendRes(res, 200, result, "Migration completed");
});

export const getBooks = asyncHandler(async (req, res) => {
  const query = req.validated?.query as GetBooksQuery;
  const result = await BookService.getBooks(query);
  return sendRes(res, 200, result);
});

export const getBookById = asyncHandler(async (req, res) => {
  const { id } = req.validated!.params as { id: string };
  /**
   * NOTE:
   * Logging statements in this controller are intentionally minimal and
   * primarily included to demonstrate structured logging usage
   * (module-level child logger + request-scoped correlation via AsyncLocalStorage).
   *
   * In a real production system, we do NOT log every function entry.
   * Logging should focus on:
   *   - State transitions (e.g., migration started/completed)
   *   - External interactions (DB calls, third-party APIs)
   *   - Business-critical operations
   *   - Errors and unexpected behavior
   *
   * Excessive logging increases noise, storage cost, and reduces signal clarity.
   * The logger infrastructure exists globally — individual handlers only log
   * when meaningful operational visibility is required.
   */
  bookLogger.info("Fetching book", {
    action: "getBook",
  });

  const result = await BookService.getBookById(id);

  return sendRes(res, 200, result);
});

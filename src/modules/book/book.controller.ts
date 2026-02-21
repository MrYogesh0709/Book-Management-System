import type { Request, Response } from "express";
import { BookService } from "./book.service.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { sendRes } from "../../utils/response.js";
import type { GetBooksQuery } from "./book.validation.js";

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

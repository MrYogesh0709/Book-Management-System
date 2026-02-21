import { z } from "zod";

export const getBooksQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),

  authorId: z.uuid().optional(),
  categoryId: z.uuid().optional(),

  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),

  minRating: z.coerce.number().min(1).max(5).optional(),
  maxRating: z.coerce.number().min(1).max(5).optional(),

  search: z.string().optional(),

  sortBy: z.enum(["price", "rating", "publishedDate"]).default("publishedDate"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export const getBookByIdSchema = z.object({
  id: z.uuid(),
});

export type GetBooksQuery = z.infer<typeof getBooksQuerySchema>;
export type GetBookByIdParams = z.infer<typeof getBookByIdSchema>;

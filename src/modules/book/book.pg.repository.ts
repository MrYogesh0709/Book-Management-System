import type { Prisma } from "../../../generated/prisma/client.js";
import { prisma } from "../../config/prisma.js";

export class BookPgRepository {
  static async clearAll(tx: Prisma.TransactionClient) {
    await tx.book.deleteMany();
    await tx.category.deleteMany();
    await tx.author.deleteMany();
  }

  static async createAuthor(tx: Prisma.TransactionClient, data: Prisma.AuthorCreateInput) {
    return tx.author.create({ data });
  }

  static async createCategory(tx: Prisma.TransactionClient, data: Prisma.CategoryCreateInput) {
    return tx.category.create({ data });
  }

  static async createBook(tx: Prisma.TransactionClient, data: Prisma.BookCreateInput) {
    return tx.book.create({ data });
  }

  /**
   *  NOTE:
   * 1. Pagination: Offset-based pagination (skip/take) is suitable for this task's scale.
   * At 1M+ rows, we would switch to Keyset (Cursor) pagination to avoid the
   * O(N) performance hit of scanning discarded rows.
   * 2. Counting: SELECT COUNT(*) is expensive at scale. For a production system
   * with 50k+ QPS, we would use a 'Counter Table' strategy (updated via DB triggers)
   * or estimate counts from pg_class statistics.
   * 3. Search: search is not index-efficient. At scale, we would implement
   * Postgres Full-Text Search (GIN Index) or offload to Elasticsearch.
   */
  static async findBooks(
    where: Prisma.BookWhereInput,
    orderBy: Prisma.BookOrderByWithRelationInput,
    skip: number,
    take: number,
  ) {
    const [data, total] = await Promise.all([
      prisma.book.findMany({
        where,
        orderBy,
        skip,
        take,
        include: {
          author: true,
          category: true,
        },
      }),
      prisma.book.count({ where }),
    ]);

    return { data, total };
  }

  static async findById(id: string) {
    return prisma.book.findUnique({
      where: { id },
      include: {
        author: true,
        category: true,
      },
    });
  }
}

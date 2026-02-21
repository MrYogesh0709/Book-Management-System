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

  static async findBooks(where: any, orderBy: any, skip: number, take: number) {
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
}

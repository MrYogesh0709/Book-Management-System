import type { Prisma } from "../../../generated/prisma/client.js";
import { prisma } from "../../config/prisma.js";
import { ApiError } from "../../error/apiError.js";
import { bookLogger } from "./book.logger.js";
import { BookPgRepository } from "./book.pg.repository.js";
import { BookRepository } from "./book.repository.js";
import type { GetBooksQuery } from "./book.validation.js";

export class BookService {
  /**
   * Seeds 10 Authors, 8 Categories (with hierarchy), and 50 Books.
   * Requirement: API must be idempotent and return record counts
   */
  static async seedMongo() {
    // 1. Wipe existing data to ensure idempotency
    await BookRepository.clearMongoData();

    // 2. Seed 10 Authors
    const authorData = Array.from({ length: 10 }).map((_, i) => ({
      name: `Author ${i + 1}`,
      bio: `Senior Author ${i + 1} with expertise in distributed systems.`,
      birthDate: new Date(1970 + i, 0, 1),
      nationality: i % 2 === 0 ? "USA" : "UK",
    }));
    const authors = await BookRepository.insertAuthors(authorData);

    //3. Categories (8 records with 3-level hierarchy)
    const level1 = await BookRepository.insertCategories([
      { name: "Fiction", description: "Creative narratives" },
      { name: "Non-Fiction", description: "Fact-based knowledge" },
    ]);

    const level2 = await BookRepository.insertCategories([
      { name: "Fantasy", parentCategoryId: level1[0]._id },
      { name: "Technology", parentCategoryId: level1[1]._id },
      { name: "Science", parentCategoryId: level1[1]._id },
    ]);

    const level3 = await BookRepository.insertCategories([
      { name: "Epic Fantasy", parentCategoryId: level2[0]._id },
      { name: "Databases", parentCategoryId: level2[1]._id },
      { name: "Physics", parentCategoryId: level2[2]._id },
    ]);

    const allCategories = [...level1, ...level2, ...level3];
    // 4. Seed 50 Books
    const bookData = Array.from({ length: 50 }).map((_, i) => ({
      title: `Scalable Architecture Vol. ${i + 1}`,
      isbn: `978-0000000${i + 1}`,
      publishedDate: new Date(2020 + (i % 5), i % 12, 1),
      price: parseFloat((Math.random() * 90 + 10).toFixed(2)),
      pages: 100 + i * 10,
      language: "English",
      rating: parseFloat((Math.random() * 4 + 1).toFixed(1)),
      authorId: authors[i % authors.length]._id, // Many-to-One
      categoryId: allCategories[i % allCategories.length]._id, // Many-to-One
    }));

    const books = await BookRepository.insertBooks(bookData);

    // Return exact counts as per requirement
    return {
      authors: authors.length,
      categories: allCategories.length,
      books: books.length,
    };
  }

  static async migrateToPostgres() {
    /**
     *  NOTE: At 1M+ scale, we would avoid loading all data into memory (OOM Risk).
     * Instead, we would use MongoDB cursors to stream data in batches (e.g., 1000 records)
     * and use a dedicated Mapping Table in Postgres rather than an in-memory Map.
     */
    const { authors, categories, books } = await BookRepository.getAllMongoData();

    /**
     *  NOTE: While transactions ensure consistency, a transaction
     * containing 100M+ inserts would cause catastrophic Lock Contention
     * and WAL (Write-Ahead Log) bloat.
     * In a real-world multi-billion row system, we would migrate in
     * "idempotent chunks" (e.g., 5000 rows per transaction) with a
     * retry mechanism to avoid taking the database offline.
     */
    return prisma.$transaction(async (tx) => {
      // 1️⃣ Clear Postgres
      await BookPgRepository.clearAll(tx);

      // 2️⃣ Insert Authors
      const authorMap = new Map<string, string>();

      for (const author of authors) {
        const created = await BookPgRepository.createAuthor(tx, {
          mongoId: author._id.toString(),
          name: author.name,
          bio: author.bio,
          birthDate: author.birthDate,
          nationality: author.nationality,
        });

        authorMap.set(author._id.toString(), created.id);
      }

      // 3️⃣ Insert Categories (Hierarchy Safe)
      const categoryMap = new Map<string, string>();
      const pendingCategories = [...categories];
      let categoryCount = 0;

      while (pendingCategories.length > 0) {
        /**
         * NOTE: This iterative approach correctly handles the N-level
         * category hierarchy. For hyper-scale trees (millions of categories),
         * we would pre-sort the tree using a 'Depth' property or a
         * Breadth-First Search (BFS) in the MongoDB query itself to avoid
         * the O(N^2) worst-case performance of this while loop.
         */
        let progress = false;

        for (let i = 0; i < pendingCategories.length; i++) {
          const category = pendingCategories[i];
          const parentMongoId = category.parentCategoryId?.toString();

          if (!parentMongoId) {
            const created = await BookPgRepository.createCategory(tx, {
              mongoId: category._id.toString(),
              name: category.name,
              description: category.description,
            });

            categoryMap.set(category._id.toString(), created.id);
            categoryCount++;
            pendingCategories.splice(i, 1);
            progress = true;
            break;
          }

          if (categoryMap.has(parentMongoId)) {
            const created = await BookPgRepository.createCategory(tx, {
              mongoId: category._id.toString(),
              name: category.name,
              description: category.description,
              parent: {
                connect: { id: categoryMap.get(parentMongoId)! },
              },
            });

            categoryMap.set(category._id.toString(), created.id);
            categoryCount++;
            pendingCategories.splice(i, 1);
            progress = true;
            break;
          }
        }

        if (!progress) {
          throw new Error(
            "Category hierarchy contains circular dependency or invalid parent reference",
          );
        }
      }

      // 4️⃣ Insert Books
      /**
       *  NOTE: For 50 books, row-by-row insertion is fine.
       * At 10M+ rows, this creates massive "Network Round Trip" overhead.
       * We would use `tx.book.createMany({ data: bookBatch, skipDuplicates: true })`
       * to send 1,000+ records in a single database round-trip, significantly reducing migration time.
       */
      let bookCount = 0;

      for (const book of books) {
        await BookPgRepository.createBook(tx, {
          mongoId: book._id.toString(),
          title: book.title,
          isbn: book.isbn,
          publishedDate: book.publishedDate,
          price: book.price,
          pages: book.pages,
          language: book.language,
          rating: book.rating,
          author: {
            connect: { id: authorMap.get(book.authorId.toString())! },
          },
          category: {
            connect: { id: categoryMap.get(book.categoryId.toString())! },
          },
        });

        bookCount++;
      }

      return {
        authors: authors.length,
        categories: categoryCount,
        books: bookCount,
      };
    });
  }

  static async getBooks(query: GetBooksQuery) {
    const {
      page,
      limit,
      authorId,
      categoryId,
      minPrice,
      maxPrice,
      minRating,
      maxRating,
      search,
      sortBy,
      sortOrder,
    } = query;

    const where: Prisma.BookWhereInput = {};

    if (authorId) where.authorId = authorId;
    if (categoryId) where.categoryId = categoryId;

    if (minPrice || maxPrice) {
      where.price = {
        ...(minPrice && { gte: minPrice }),
        ...(maxPrice && { lte: maxPrice }),
      };
    }

    if (minRating || maxRating) {
      where.rating = {
        ...(minRating && { gte: minRating }),
        ...(maxRating && { lte: maxRating }),
      };
    }

    if (search) {
      where.title = {
        contains: search,
        mode: "insensitive",
      };
    }

    const skip = (page - 1) * limit;

    const orderBy = {
      [sortBy]: sortOrder,
    };

    const { data, total } = await BookPgRepository.findBooks(where, orderBy, skip, limit);

    return {
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      data,
    };
  }

  static async getBookById(id: string) {
    const book = await BookPgRepository.findById(id);

    if (!book) {
      throw new ApiError(404, "Book not found");
    }

    bookLogger.info("Book Returned", { book: book.id });
    return book;
  }
}

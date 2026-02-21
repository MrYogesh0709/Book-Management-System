import { AuthorModel, CategoryModel, BookModel } from "../../mongo/index.model.js";

export class BookRepository {
  static async clearMongoData() {
    /**
     * Clears all collections to ensure seeding is idempotent.
     * Scalability Note: At 100M+ rows, use db.dropCollection() instead of deleteMany.
     */
    await Promise.all([
      BookModel.deleteMany({}),
      CategoryModel.deleteMany({}),
      AuthorModel.deleteMany({}),
    ]);
  }

  static async insertAuthors(data: unknown[]) {
    return AuthorModel.insertMany(data);
  }

  static async insertCategories(data: unknown[]) {
    return CategoryModel.insertMany(data);
  }

  static async insertBooks(data: unknown[]) {
    return BookModel.insertMany(data);
  }

  static async getAllMongoData() {
    const authors = await AuthorModel.find().lean();
    const categories = await CategoryModel.find().lean();
    const books = await BookModel.find().lean();

    return { authors, categories, books };
  }
}

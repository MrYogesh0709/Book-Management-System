import { Schema, type Document, type Types, model } from "mongoose";
import { MODEL_NAMES } from "../constants/model-names.js";
import { baseTransform } from "./plugin/transform.plugin.js";

export interface IBook extends Document {
  title: string;
  isbn: string;
  publishedDate?: Date;
  price?: number;
  pages?: number;
  language?: string;
  rating?: number;
  authorId: Types.ObjectId;
  categoryId: Types.ObjectId;
  createdAt: Date;
}

const bookSchema = new Schema<IBook>(
  {
    title: { type: String, required: true },
    isbn: { type: String, required: true, unique: true },
    publishedDate: { type: Date },
    price: { type: Number },
    pages: { type: Number },
    language: { type: String },
    rating: { type: Number, min: 1, max: 5 },
    authorId: {
      type: Schema.Types.ObjectId,
      ref: "Author",
      required: true,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

baseTransform(bookSchema);

export const BookModel = model<IBook>(MODEL_NAMES.BOOK, bookSchema);

import { Schema, type Document, model } from "mongoose";
import { MODEL_NAMES } from "../constants/model-names.js";
import { baseTransform } from "./plugin/transform.plugin.js";

export interface IAuthor extends Document {
  name: string;
  bio?: string;
  birthDate?: Date;
  nationality?: string;
  createdAt: Date;
}

const authorSchema = new Schema<IAuthor>(
  {
    name: { type: String, required: true },
    bio: { type: String },
    birthDate: { type: Date },
    nationality: { type: String },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

baseTransform(authorSchema);

export const AuthorModel = model<IAuthor>(MODEL_NAMES.AUTHOR, authorSchema);

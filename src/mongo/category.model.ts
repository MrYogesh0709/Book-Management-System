import { Schema, type Document, type Types, model } from "mongoose";
import { MODEL_NAMES } from "../constants/model-names.js";
import { baseTransform } from "./plugin/transform.plugin.js";

export interface ICategory extends Document {
  name: string;
  description?: string;
  parentCategoryId?: Types.ObjectId | null;
  createdAt: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, unique: true },
    description: { type: String },
    parentCategoryId: {
      type: Schema.Types.ObjectId,
      ref: MODEL_NAMES.CATEGORY,
      default: null,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

baseTransform(categorySchema);

export const CategoryModel = model<ICategory>(MODEL_NAMES.CATEGORY, categorySchema);

import { Schema } from "mongoose";
import { Types } from "mongoose";

export function baseTransform<T>(schema: Schema<T>): void {
  const transform = (_: unknown, ret: any) => {
    if (ret._id instanceof Types.ObjectId) {
      ret.id = ret._id.toString();
    } else {
      ret.id = ret._id;
    }

    delete ret._id;
    delete ret.__v;

    return ret;
  };

  schema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform,
  });

  schema.set("toObject", {
    virtuals: true,
    versionKey: false,
    transform,
  });
}

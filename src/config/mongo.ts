import mongoose from "mongoose";
import { env } from "./env.config..js";
import { logger } from "../utils/logger.js";

export async function connectToMongo() {
  try {
    await mongoose.connect(env.MONGO_URI);

    logger.info("MongoDB connected");
  } catch (error) {
    logger.error("MongoDB connection failed", error);
    process.exit(1);
  }
}

import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client.js";
import { env } from "./env.config..js";
import { logger } from "../utils/logger.js";

const connectionString = `${env.DATABASE_URL}`;

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function connectToPostgres() {
  try {
    await prisma.$connect();
    console.log("PostgreSQL connected");
  } catch (error) {
    logger.error("PostgreSQL connection failed", error);
    process.exit(1);
  }
}

export { prisma, connectToPostgres };

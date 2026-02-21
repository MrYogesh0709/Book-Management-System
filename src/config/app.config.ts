import { env } from "./env.config..js";

export const AppConfig = {
  isDevelopment: env.NODE_ENV === "development",
  isProduction: env.NODE_ENV === "production",
  isTest: env.NODE_ENV === "test",

  jsonLimit: "10mb",
} as const;

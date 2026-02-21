import app from "./app.js";
import { logger } from "./utils/logger.js";
import { connectToMongo } from "./config/mongo.js";
import { connectToPostgres } from "./config/prisma.js";
import { env } from "./config/env.config..js";

const PORT = env.PORT;

let httpServer: ReturnType<typeof app.listen>;

/* ============================
   Graceful Shutdown
============================ */

function shutdown(signal: string) {
  logger.warn(`Received ${signal}. Shutting down gracefully...`);

  if (httpServer) {
    httpServer.close(() => {
      logger.info("HTTP server closed");
      process.exit(0);
    });
  }

  // Force shutdown if hanging
  setTimeout(() => {
    logger.error("Force shutdown after timeout");
    process.exit(1);
  }, 10000);
}

/* ============================
   Bootstrap
============================ */

async function bootstrap() {
  try {
    // 1️⃣ Connect MongoDB
    await connectToMongo();

    // 2️⃣ Connect PostgreSQL
    await connectToPostgres();

    // 3️⃣ Start HTTP server
    httpServer = app.listen(PORT, () => {
      logger.info(`Server running at http://localhost:${PORT}`);
    });

    httpServer.on("error", (err: NodeJS.ErrnoException) => {
      if (err.code === "EADDRINUSE") {
        logger.error(`Port ${PORT} already in use`);
      } else {
        logger.error("HTTP server error", err);
      }
      process.exit(1);
    });
  } catch (err) {
    logger.error("Startup failure. Application will exit.", err);
    process.exit(1);
  }
}

bootstrap();

/* ============================
   Process-Level Handlers
============================ */

process.on("uncaughtException", (err) => {
  logger.error("Uncaught exception — exiting", err);
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled promise rejection — exiting", reason);
  process.exit(1);
});

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

// import app from "./app.js";
// import { logger } from "./utils/logger.js";
// import { connectToMongo } from "./config/mongo.js";
// import { connectToPostgres } from "./config/prisma.js";
// import { env } from "./config/env.config..js";
// import { execSync } from "child_process";

// const PORT = env.PORT;

// let httpServer: ReturnType<typeof app.listen>;

// function shutdown(signal: string) {
//   logger.warn(`Received ${signal}. Shutting down gracefully...`);

//   if (httpServer) {
//     httpServer.close(() => {
//       logger.info("HTTP server closed");
//       process.exit(0);
//     });
//   }

//   setTimeout(() => {
//     logger.error("Force shutdown after timeout");
//     process.exit(1);
//   }, 10000);
// }

// async function bootstrap() {
//   try {
//     console.log("BOOTSTRAP STARTED");

//     // 1️⃣ Run Prisma migration first
//     console.log(process.env, "envs");
//     console.log("Running Prisma migrations...");
//     execSync("npx prisma migrate deploy", { stdio: "inherit" });
//     console.log("Prisma migration complete");

//     // 2️⃣ Connect MongoDB
//     await connectToMongo();
//     console.log("Mongo connected");
//     // 3️⃣ Connect PostgreSQL
//     await connectToPostgres();
//     console.log("Postgres connected");

//     // 4️⃣ Start server
//     httpServer = app.listen(PORT, () => {
//       logger.info(`Server running at http://localhost:${PORT}`);
//     });
//   } catch (err) {
//     logger.error("Startup failure. Application will exit.", err);
//     process.exit(1);
//   }
// }

// bootstrap();

// process.on("uncaughtException", (err) => {
//   logger.error("Uncaught exception — exiting", err);
//   process.exit(1);
// });

// process.on("unhandledRejection", (reason) => {
//   logger.error("Unhandled promise rejection — exiting", reason);
//   process.exit(1);
// });

// process.on("SIGTERM", () => shutdown("SIGTERM"));
// process.on("SIGINT", () => shutdown("SIGINT"));

import express from "express";
import helmet from "helmet";
import cors from "cors";

import { requestContextMiddleware } from "./middlewares/request-context.middleware.js";
import { morganMiddleware } from "./utils/logger.js";
import { notFoundMiddleware } from "./error/notFound.js";
import { errorMiddleware } from "./error/errorHandler.js";

import routes from "./routes/index.routes.js";
import { AppConfig } from "./config/app.config.js";

const app = express();

app.set("trust proxy", 1);

/* ============================
   Core Middlewares
============================ */

app.use(requestContextMiddleware);
app.use(cors());
app.use(helmet());

app.use(
  express.json({
    limit: AppConfig.jsonLimit,
  }),
);

app.use(express.urlencoded({ extended: true }));

app.use(morganMiddleware);

/* ============================
   Health Check Route
============================ */

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
  });
});

app.use("/api/v1", routes);

/* ============================
   404 Handler
============================ */

app.use(notFoundMiddleware);

/* ============================
   Global Error Handler
============================ */

app.use(errorMiddleware);

export default app;

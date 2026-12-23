import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import morgan from "morgan";

import { env } from "./config/env.js";
import apiRoutes from "./routes/index.js";
import { notFoundHandler } from "./middlewares/notFound.middleware.js";
import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

app.set("trust proxy", 1);

app.use(helmet());
app.use(morgan(env.IS_PROD ? "combined" : "dev"));

const isAllowedOrigin = (origin: string): boolean => {
  if (env.CORS_ORIGINS.includes(origin)) return true;
  if (/^https:\/\/([a-z0-9-]+\.)*shikhaibd\.com$/i.test(origin)) return true;
  if (!env.IS_PROD && /^http:\/\/([a-z0-9-]+\.)*localhost(:\d+)?$/i.test(origin)) {
    return true;
  }
  return false;
};

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || isAllowedOrigin(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Pre-launch indexing lock: prevent search engines from indexing API endpoints
app.use((_req, res, next) => {
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  next();
});

app.get("/robots.txt", (_req, res) => {
  res.type("text/plain").send("User-agent: *\nDisallow: /\n");
});

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "ShikhaiBD Marketing & CMS API is running",
    service: "webbackend.shikhaibd.com",
    health: "/health",
  });
});

app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    status: "ok",
    service: "webbackend.shikhaibd.com",
    environment: env.NODE_ENV,
  });
});

app.use("/api/v1", apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;

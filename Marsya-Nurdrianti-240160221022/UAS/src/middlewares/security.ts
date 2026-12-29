import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import type { RequestHandler } from "express";
import { getConfig } from "../config/env.ts";
import { tooManyRequestsError } from "../errors/app-error.ts";

export const securityHeaders: RequestHandler = helmet();

export function createCorsMiddleware(): RequestHandler {
  const config = getConfig();
  return cors({
    origin(origin, callback) {
      if (!origin || config.corsOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
    optionsSuccessStatus: 204,
  });
}

export function createApiRateLimiter(): RequestHandler {
  const config = getConfig();
  return rateLimit({
    windowMs: config.rateLimitWindowMs,
    limit: config.rateLimitMax,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(tooManyRequestsError("Terlalu banyak permintaan ke API, coba lagi nanti"));
    },
  });
}

export function createAuthRateLimiter(): RequestHandler {
  const config = getConfig();
  return rateLimit({
    windowMs: config.rateLimitWindowMs,
    limit: config.authRateLimitMax,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(tooManyRequestsError("Terlalu banyak percobaan autentikasi, coba lagi nanti"));
    },
  });
}

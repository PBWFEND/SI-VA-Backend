import { randomUUID } from "node:crypto";
import cors from "cors";
import type { Request, RequestHandler } from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { ambilKonfigurasi } from "../config/env.ts";

export interface RequestBerId extends Request {
  requestId?: string;
}

export const beriRequestId: RequestHandler = (request, response, next) => {
  const id = randomUUID();
  (request as RequestBerId).requestId = id;
  response.setHeader("X-Request-Id", id);
  next();
};

export const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'none'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"],
      baseUri: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false,
  frameguard: { action: "deny" },
  referrerPolicy: { policy: "no-referrer" },
});

export const permissionsPolicy: RequestHandler = (_req, res, next) => {
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
};

export const corsTerbatas = () =>
  cors({
    origin: (origin, callback) => {
      const { corsOrigins } = ambilKonfigurasi();
      if (!origin) {
        callback(null, true);
        return;
      }
      callback(null, corsOrigins.includes(origin));
    },
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    exposedHeaders: ["X-Request-Id"],
    credentials: false,
    maxAge: 600,
  });

export const buatPembatasiGlobal = () => {
  const { rateLimitWindowMs, rateLimitMax } = ambilKonfigurasi();
  return rateLimit({
    windowMs: rateLimitWindowMs,
    limit: rateLimitMax,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (_request, response) => {
      response.status(429).json({
        success: false,
        message: "Terlalu banyak permintaan, coba lagi nanti",
      });
    },
  });
};

export const buatPembatasiAuth = () => {
  const { authRateLimitWindowMs, authRateLimitMax } = ambilKonfigurasi();
  return rateLimit({
    windowMs: authRateLimitWindowMs,
    limit: authRateLimitMax,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (_request, response) => {
      response.status(429).json({
        success: false,
        message: "Terlalu banyak percobaan autentikasi, coba lagi nanti",
      });
    },
  });
};

export const buatPembatasiWriteBisnis = () => {
  const { writeRateLimitWindowMs, writeRateLimitMax } = ambilKonfigurasi();
  return rateLimit({
    windowMs: writeRateLimitWindowMs,
    limit: writeRateLimitMax,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (_request, response) => {
      response.status(429).json({
        success: false,
        message: "Terlalu banyak permintaan penulisan data absensi, coba lagi nanti",
      });
    },
  });
};

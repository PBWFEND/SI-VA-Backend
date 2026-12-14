/**
 * Pertemuan 12 — Security middleware (Helmet, CORS whitelist, Rate Limiting) berbasis konfigurasi terpusat.
 */

import type { RequestHandler } from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { konfigurasi } from "../config/env.ts";
import { tooManyRequestsError } from "../errors/app-error.ts";

export const securityHeaders: RequestHandler = helmet();

export const corsTerbatas: RequestHandler = cors({
  origin: (origin, callback) => {
    if (!origin) {
      callback(null, true);
      return;
    }
    callback(null, konfigurasi.corsOrigins.includes(origin));
  },
});

export const createGlobalRateLimiter = (windowMsOverride?: number, limitOverride?: number): RequestHandler =>
  rateLimit({
    windowMs: windowMsOverride ?? konfigurasi.rateLimitWindowMs,
    limit: limitOverride ?? konfigurasi.rateLimitMax,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    keyGenerator: (req) => req.ip ?? req.socket.remoteAddress ?? "127.0.0.1",
    validate: { ip: false, keyGeneratorIpFallback: false },
    handler: (_req, _res, next) => {
      next(tooManyRequestsError("Terlalu banyak permintaan, coba lagi nanti"));
    },
  });

export const createAuthRateLimiter = (windowMsOverride?: number, limitOverride?: number): RequestHandler =>
  rateLimit({
    windowMs: windowMsOverride ?? konfigurasi.authRateLimitWindowMs,
    limit: limitOverride ?? konfigurasi.authRateLimitMax,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    keyGenerator: (req) => req.ip ?? req.socket.remoteAddress ?? "127.0.0.1",
    validate: { ip: false, keyGeneratorIpFallback: false },
    handler: (_req, _res, next) => {
      next(tooManyRequestsError("Terlalu banyak percobaan autentikasi, coba lagi nanti"));
    },
  });

export const pembatasiRequest: RequestHandler = createGlobalRateLimiter();
export const pembatasiAuth: RequestHandler = createAuthRateLimiter();

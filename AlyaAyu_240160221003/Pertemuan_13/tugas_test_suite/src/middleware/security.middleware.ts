import type { RequestHandler } from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { konfigurasi } from "../config/env.ts";
import { rateLimitedError } from "../errors/app-error.ts";

export const securityHeaders: RequestHandler = helmet();

export const corsTerbatas = cors({
  origin: (origin, callback) => {
    if (!origin) {
      callback(null, true);
      return;
    }
    callback(null, konfigurasi.corsOrigin.includes(origin));
  },
});

export const pembatasiRequest = rateLimit({
  windowMs: konfigurasi.rateLimitWindowMs,
  limit: konfigurasi.rateLimitMax,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(rateLimitedError("Terlalu banyak permintaan, coba lagi nanti"));
  },
});

export const pembatasiAuth = rateLimit({
  windowMs: konfigurasi.rateLimitWindowMs,
  limit: konfigurasi.authRateLimitMax,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(rateLimitedError("Terlalu banyak percobaan autentikasi, coba lagi nanti"));
  },
});

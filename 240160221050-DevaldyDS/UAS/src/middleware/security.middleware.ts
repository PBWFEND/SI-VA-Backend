import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { konfigurasi } from "../config/env.js";
import { forbiddenError, tooManyRequestsError } from "../errors/app-error.js";

export const securityHeaders = helmet();

export const corsMiddleware = cors({
  origin: (origin, callback) => {
    if (!origin || konfigurasi.corsOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(forbiddenError("Origin CORS tidak diizinkan"));
  },
});

export const postBukuLimiter = rateLimit({
  windowMs: 10_000,
  limit: konfigurasi.postBukuRateLimit,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(tooManyRequestsError("Terlalu banyak permintaan tambah buku. Coba lagi nanti."));
  },
});

export const authLimiter = rateLimit({
  windowMs: 60_000,
  limit: konfigurasi.authRateLimit,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(tooManyRequestsError("Terlalu banyak percobaan autentikasi. Coba lagi nanti."));
  },
});

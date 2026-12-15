import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { ambilKonfigurasi } from "../config/env.ts";

export const securityHeaders = helmet();

export const corsTerbatas = cors({
  origin: (origin, callback) => {
    const { corsOrigin } = ambilKonfigurasi();
    if (!origin) return callback(null, true);
    callback(null, corsOrigin.includes(origin));
  },
});

export function buatRateLimiter() {
  const cfg = ambilKonfigurasi();
  return rateLimit({
    windowMs: cfg.rateLimitWindowMs,
    limit: cfg.rateLimitMax,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
      success: false,
      code: "VALIDATION_ERROR",
      message: "Terlalu banyak permintaan, coba lagi nanti",
    },
  });
}

export function buatAuthRateLimiter() {
  const cfg = ambilKonfigurasi();
  return rateLimit({
    windowMs: cfg.rateLimitWindowMs,
    limit: cfg.authRateLimitMax,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
      success: false,
      code: "VALIDATION_ERROR",
      message: "Terlalu banyak percobaan autentikasi, coba lagi nanti",
    },
  });
}

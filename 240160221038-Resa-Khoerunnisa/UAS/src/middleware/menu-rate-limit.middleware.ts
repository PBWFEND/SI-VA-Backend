
import { rateLimit } from "express-rate-limit";
import type { RequestHandler } from "express";
import { konfigurasi } from "../config/env.ts";

export const menuRateLimiter: RequestHandler =
  konfigurasi.nodeEnv === "test"
    ? (_req, _res, next) => next()
    : rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 5,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        message: {
          success: false,
          message: "Terlalu banyak permintaan. Silakan coba lagi nanti."
        }
      });

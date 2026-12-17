import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { ambilKonfigurasi } from "../config/env.ts";
import type { RequestDenganKonteks } from "./request-context.middleware.ts";

export const pasangHelmet = helmet();

export const corsTerbatas = cors({
  origin: (origin, callback) => {
    if (!origin) {
      callback(null, true);
      return;
    }
    const { corsOrigins } = ambilKonfigurasi();
    callback(null, corsOrigins.includes(origin));
  },
});

export const pembatasiUmum = rateLimit({
  windowMs: ambilKonfigurasi().rateLimitWindowMs,
  limit: ambilKonfigurasi().rateLimitMax,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      code: "RATE_LIMITED",
      message: "Terlalu banyak permintaan, coba lagi nanti",
      requestId: (req as RequestDenganKonteks).requestId ?? "-",
    });
  },
});

export const pembatasiKetat = rateLimit({
  windowMs: ambilKonfigurasi().rateLimitWindowMs,
  limit: ambilKonfigurasi().rateLimitWriteMax,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      code: "RATE_LIMITED",
      message: "Terlalu banyak permintaan pada endpoint sensitif, coba lagi nanti",
      requestId: (req as RequestDenganKonteks).requestId ?? "-",
    });
  },
});

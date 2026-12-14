import type { RequestHandler } from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { ambilKonfigurasi } from "../config/env.ts";
import { rateLimitedError } from "../errors/app-error.ts";

const bacaWindowMs = (): number => {
  const angka = Number(process.env.RATE_LIMIT_WINDOW_MS);
  return Number.isSafeInteger(angka) && angka > 0 ? angka : 15_000;
};

const bacaLimit = (kunci: "rateLimitMax" | "authRateLimitMax", bawaan: number): number => {
  try {
    return ambilKonfigurasi()[kunci];
  } catch {
    return bawaan;
  }
};

export const securityHeaders: RequestHandler = helmet();

export const corsTerbatas = cors({
  origin: (origin, callback) => {
    if (!origin) {
      callback(null, true);
      return;
    }
    try {
      callback(null, ambilKonfigurasi().corsOrigin.includes(origin));
    } catch {
      callback(null, false);
    }
  },
});

export const pembatasiRequest = rateLimit({
  windowMs: bacaWindowMs(),
  limit: () => bacaLimit("rateLimitMax", 20),
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(rateLimitedError("Terlalu banyak permintaan, coba lagi nanti"));
  },
});

export const pembatasiAuth = rateLimit({
  windowMs: bacaWindowMs(),
  limit: () => bacaLimit("authRateLimitMax", 10),
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(rateLimitedError("Terlalu banyak percobaan autentikasi, coba lagi nanti"));
  },
});

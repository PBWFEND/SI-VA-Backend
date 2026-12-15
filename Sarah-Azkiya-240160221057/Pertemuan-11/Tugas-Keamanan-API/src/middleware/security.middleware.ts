import crypto from "node:crypto";
import type { Request, RequestHandler } from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import helmet from "helmet";

export interface RequestBerId extends Request {
  requestId?: string;
}

const bacaAngka = (nama: string, cadangan: number): number => {
  const mentah = process.env[nama];
  if (typeof mentah !== "string" || mentah.trim() === "") return cadangan;
  const angka = Number(mentah);
  return Number.isInteger(angka) && angka > 0 ? angka : cadangan;
};

/**
 * Memberikan X-Request-Id unik pada setiap request dan header response.
 */
export const beriRequestId: RequestHandler = (req, res, next) => {
  const id = crypto.randomUUID();
  (req as RequestBerId).requestId = id;
  res.setHeader("X-Request-Id", id);
  next();
};

/**
 * Security Headers via Helmet (dipasang paling awal sebelum route).
 */
export const securityHeaders = helmet();

/**
 * CORS selektif berbasis daftar origin pada environment variable CORS_ORIGIN.
 * Request non-browser tanpa header Origin tetap diizinkan, sedangkan Origin
 * yang tidak ada di whitelist tidak menerima Access-Control-Allow-Origin.
 */
export const corsTerbatas = cors({
  origin: (origin, callback) => {
    const daftarIzin = (process.env.CORS_ORIGIN ?? "")
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    if (!origin) {
      callback(null, true);
      return;
    }

    callback(null, daftarIzin.includes(origin));
  },
});

/**
 * Rate limiter global API.
 */
export const pembatasiRequest = rateLimit({
  windowMs: bacaAngka("RATE_LIMIT_WINDOW_MS", 15_000),
  limit: bacaAngka("RATE_LIMIT_MAX", 20),
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak permintaan, coba lagi nanti",
  },
});

/**
 * Rate limiter lebih ketat untuk endpoint sensitif (autentikasi & penulisan).
 */
export const pembatasiAuth = rateLimit({
  windowMs: bacaAngka("RATE_LIMIT_WINDOW_MS", 15_000),
  limit: bacaAngka("AUTH_RATE_LIMIT_MAX", 10),
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak percobaan autentikasi, coba lagi nanti",
  },
});

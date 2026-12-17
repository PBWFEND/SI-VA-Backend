import { randomUUID } from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";

export interface RequestDenganId extends Request {
  requestId?: string;
}

const bacaAngkaEnv = (nama: string, cadangan: number): number => {
  const mentah = process.env[nama];
  if (typeof mentah !== "string" || mentah.trim() === "") {
    return cadangan;
  }
  const angka = Number(mentah.trim());
  if (!Number.isInteger(angka) || angka <= 0) {
    return cadangan;
  }
  return angka;
};

/**
 * Menetapkan X-Request-Id unik pada setiap request untuk korelasi log tanpa membocorkan detail internal.
 */
export const beriRequestId = (
  req: RequestDenganId,
  res: Response,
  next: NextFunction
) => {
  const id = randomUUID();
  req.requestId = id;
  res.setHeader("X-Request-Id", id);
  next();
};

/**
 * Security headers dipasang paling awal agar response 404, 429, dan 500 ikut terlindungi.
 */
export const pasangHelmet = helmet();

/**
 * CORS selektif berbasis allowlist CORS_ORIGIN (tidak pernah memakai origin: true atau *).
 */
export const corsTerbatas = cors({
  origin: (origin, callback) => {
    const daftarIzin = (process.env.CORS_ORIGIN ?? "http://localhost:5173")
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    // Request non-browser (seperti curl / Postman) tidak mengirim header Origin.
    if (!origin) {
      callback(null, true);
      return;
    }

    callback(null, daftarIzin.includes(origin));
  },
});

/**
 * Pembatas laju request umum untuk seluruh endpoint API.
 */
export const pembatasiUmum = rateLimit({
  windowMs: bacaAngkaEnv("RATE_LIMIT_WINDOW_MS", 15_000),
  limit: bacaAngkaEnv("RATE_LIMIT_MAX", 100),
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak permintaan, coba lagi nanti",
  },
});

/**
 * Pembatas laju request yang lebih ketat untuk endpoint autentikasi dan operasi tulis.
 */
export const pembatasiKetat = rateLimit({
  windowMs: bacaAngkaEnv("RATE_LIMIT_WINDOW_MS", 15_000),
  limit: bacaAngkaEnv("RATE_LIMIT_WRITE_MAX", 20),
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak permintaan pada endpoint sensitif, coba lagi nanti",
  },
});

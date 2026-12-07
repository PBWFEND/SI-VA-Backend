/**
 * Pertemuan 11 — Middleware keamanan aplikasi.
 * Tujuan: memasang request ID, security header (Helmet), CORS selektif,
 *         dan rate limiting (global & khusus endpoint auth) sebelum route bisnis.
 */

import { randomUUID } from "node:crypto";
import type { Request, RequestHandler } from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

const bacaAngka = (nama: string, cadangan: number): number => {
  const nilai = process.env[nama];
  if (nilai === undefined) return cadangan;
  const angka = Number(nilai);
  return Number.isFinite(angka) && angka > 0 ? angka : cadangan;
};

/** Security header dari helmet (X-Content-Type-Options, X-Frame-Options, CSP, dll). */
export const securityHeaders: RequestHandler = helmet();

/** CORS selektif berdasarkan daftar whitelist pada environment CORS_ORIGIN. */
export const corsTerbatas: RequestHandler = cors({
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

/** Rate limiter global untuk seluruh request API. */
export const createGlobalRateLimiter = (windowMsOverride?: number, limitOverride?: number): RequestHandler =>
  rateLimit({
    windowMs: windowMsOverride ?? bacaAngka("RATE_LIMIT_WINDOW_MS", 15_000),
    limit: limitOverride ?? bacaAngka("RATE_LIMIT_MAX", 20),
    standardHeaders: "draft-7",
    legacyHeaders: false,
    keyGenerator: (req) => req.ip ?? req.socket.remoteAddress ?? "127.0.0.1",
    validate: { ip: false, keyGeneratorIpFallback: false },
    message: { success: false, message: "Terlalu banyak permintaan, coba lagi nanti" },
  });

/** Rate limiter lebih ketat khusus endpoint /auth (mencegah brute-force login/register). */
export const createAuthRateLimiter = (windowMsOverride?: number, limitOverride?: number): RequestHandler =>
  rateLimit({
    windowMs: windowMsOverride ?? bacaAngka("AUTH_RATE_LIMIT_WINDOW_MS", 60_000),
    limit: limitOverride ?? bacaAngka("AUTH_RATE_LIMIT_MAX", 10),
    standardHeaders: "draft-7",
    legacyHeaders: false,
    keyGenerator: (req) => req.ip ?? req.socket.remoteAddress ?? "127.0.0.1",
    validate: { ip: false, keyGeneratorIpFallback: false },
    message: { success: false, message: "Terlalu banyak percobaan autentikasi, coba lagi nanti" },
  });

export const pembatasiRequest: RequestHandler = createGlobalRateLimiter();
export const pembatasiAuth: RequestHandler = createAuthRateLimiter();

export type RequestBerId = Request & { requestId?: string };

/** Menempelkan UUID unik pada setiap request dan header X-Request-Id untuk korelasi log. */
export const beriRequestId: RequestHandler = (request, response, next) => {
  const id = randomUUID();
  (request as RequestBerId).requestId = id;
  response.setHeader("X-Request-Id", id);
  next();
};


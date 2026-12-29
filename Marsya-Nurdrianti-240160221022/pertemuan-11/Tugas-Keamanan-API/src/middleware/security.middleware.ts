import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { randomUUID } from "node:crypto";
import type { Request, Response, NextFunction } from "express";

function readPositiveInt(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export const securityHeaders = helmet();

const allowedOrigins = (process.env["CORS_ORIGIN"] ?? "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const corsOptions = cors({
  origin(origin, callback) {
    // Non-browser clients (curl/Postman/server-to-server) may omit Origin.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(null, false);
  },
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
  optionsSuccessStatus: 204,
});

export const apiRateLimit = rateLimit({
  windowMs: readPositiveInt(process.env["RATE_LIMIT_WINDOW_MS"], 15 * 60 * 1000),
  limit: readPositiveInt(process.env["RATE_LIMIT_MAX"], 100),
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Terlalu banyak permintaan, coba lagi nanti" },
});

export function requestId(req: Request, res: Response, next: NextFunction) {
  const incoming = req.header("x-request-id");
  const id = incoming && /^[a-zA-Z0-9._-]{1,80}$/.test(incoming)
    ? incoming
    : randomUUID();
  res.setHeader("X-Request-Id", id);
  res.locals["requestId"] = id;
  next();
}

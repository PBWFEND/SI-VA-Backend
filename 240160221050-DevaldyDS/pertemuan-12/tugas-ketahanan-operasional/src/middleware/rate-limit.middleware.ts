import rateLimit from "express-rate-limit";
import { tooManyRequestsError } from "../errors/app-error.js";

export const postBukuLimiter = rateLimit({
  windowMs: 10 * 1000,
  limit: 3,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(
      tooManyRequestsError(
        "Terlalu banyak permintaan penambahan buku. Silakan coba lagi dalam beberapa saat.",
      ),
    );
  },
});

export const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(
      tooManyRequestsError(
        "Terlalu banyak percobaan autentikasi. Silakan coba lagi dalam 1 menit.",
      ),
    );
  },
});

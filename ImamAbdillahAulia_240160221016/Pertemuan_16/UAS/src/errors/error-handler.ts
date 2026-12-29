/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import type { NextFunction, Request, Response } from "express";
import { AppError } from "./app-error.ts";

export const errorHandler = (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const requestId = String(res.locals.requestId ?? "");
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ success: false, code: err.code, message: err.message, requestId });
  }
  return res.status(500).json({ success: false, code: "INTERNAL_ERROR", message: "Terjadi kesalahan pada server", requestId });
};

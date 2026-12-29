/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import { randomUUID } from "node:crypto";
import express, { type NextFunction, type Request, type Response } from "express";
import { AppError } from "./src/errors/app-error.ts";
import { catatLog } from "./src/logger/logger.ts";

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  const requestId = req.header("x-request-id") ?? randomUUID();
  res.setHeader("X-Request-Id", requestId);
  res.locals.requestId = requestId;
  next();
});

app.get("/health", (_req, res) => {
  res.json({ success: true, layanan: "SaranaKampus Observability API", pertemuan: 12 });
});

app.get("/uji-redaksi", (_req, res) => {
  catatLog("info", "Uji redaksi log sensitif", { email: "imam@kampus.ac.id", password: "rahasia-super-aman", token: "jwt-xyz" });
  res.json({ success: true, message: "Log sudah ditulis dengan field sensitif disamarkan ([REDACTED])" });
});

app.use((_req, _res, next) => next(new AppError(404, "NOT_FOUND", "Endpoint tidak ditemukan")));

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const requestId = String(res.locals.requestId ?? "");
  if (err instanceof AppError) {
    catatLog("warn", err.message, { code: err.code, requestId });
    return res.status(err.statusCode).json({ success: false, code: err.code, message: err.message, requestId });
  }
  catatLog("error", "Galat internal", { requestId });
  return res.status(500).json({ success: false, code: "INTERNAL_ERROR", message: "Terjadi kesalahan pada server", requestId });
});

export default app;

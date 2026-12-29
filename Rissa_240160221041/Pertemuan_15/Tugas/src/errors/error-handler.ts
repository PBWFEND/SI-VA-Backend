/**
 * Pertemuan 15 — Error handler terpusat.
 * Tujuan: mempertahankan bentuk response error dan mencatat kegagalan pada
 *         lingkungan production tanpa membocorkan detail internal ke client.
 * Cara menjalankan: dipasang paling akhir pada app.ts.
 * Contoh pengujian: POST /api/buku dengan judul kosong menghasilkan 400.
 */

import type { ErrorRequestHandler } from "express";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";
import { AppError, type KodeError } from "./app-error.ts";

/** Bentuk error yang dikirim ke client. */
type MuatanError = { 
  statusCode: number;
  code: KodeError;
  message: string;
  details?: unknown;
};

/** Error aplikasi sudah membawa status dan kode, sehingga diteruskan apa adanya. */
const dariAppError = (error: AppError): MuatanError => ({
  statusCode: error.statusCode,
  code: error.code,
  message: error.message,
  ...(error.details !== undefined ? { details: error.details } : {}),
});

/**
 * Body parser Express menandai kegagalannya melalui properti `type`.
 * JSON rusak menjadi 400, sedangkan body melebihi batas menjadi 413.
 */
const dariBodyParser = (error: Error): MuatanError | undefined => {
  const tipe = (error as Error & { type?: string }).type;
  if (tipe === "entity.parse.failed") {
    return { statusCode: 400, code: "VALIDATION_ERROR", message: "Body JSON tidak valid" };
  }
  if (tipe === "entity.too.large") {
    return { statusCode: 413, code: "VALIDATION_ERROR", message: "Ukuran body melebihi batas" };
  }
  return undefined;
};

/**
 * Urutan pemeriksaan menentukan hasil: AppError lebih dulu agar statusnya tidak
 * tertimpa, lalu error parser, lalu kegagalan yang tidak dikenali.
 */
const petakan = (error: unknown): MuatanError => {
  if (error instanceof AppError) return dariAppError(error);
  if (error instanceof Error) {
    const dariParser = dariBodyParser(error);
    if (dariParser !== undefined) return dariParser;
  }
  return { statusCode: 500, code: "INTERNAL", message: "Terjadi kesalahan pada server" };
};

/**
 * Middleware error wajib memiliki empat parameter agar dikenali Express.
 * Pengenal request dikirim kembali agar log production dapat dicari dengan nilai
 * yang sama seperti yang diterima client.
 */
export const errorHandler: ErrorRequestHandler = (error, request, response, _next) => {
  const requestId = (request as RequestBerId).requestId ?? "-";
  const muatan = petakan(error);

  if (process.env.NODE_ENV !== "test") {
    const baris = {
      waktu: new Date().toISOString(),
      tingkat: muatan.statusCode >= 500 ? "error" : "warn",
      pesan: muatan.message,
      requestId,
      statusCode: muatan.statusCode,
      code: muatan.code,
    };
    process.stderr.write(`${JSON.stringify(baris)}\n`);
  }

  response.status(muatan.statusCode).json({
    success: false,
    code: muatan.code,
    message: muatan.message,
    ...(muatan.details !== undefined ? { details: muatan.details } : {}),
    requestId,
  });
}; 
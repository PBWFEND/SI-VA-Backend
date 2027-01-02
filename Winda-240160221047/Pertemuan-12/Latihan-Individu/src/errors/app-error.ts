/**
 * Pertemuan 12 — Kelas error aplikasi.
 */

export type KodeError =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "CONFLICT"
  | "FORBIDDEN"
  | "INTERNAL";

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: KodeError;
  readonly details?: unknown;
  readonly isOperational: boolean;

  constructor(
    pesan: string,
    statusCode: number,
    code: KodeError,
    details?: unknown,
    isOperational = true,
  ) {
    super(pesan);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = isOperational;
  }
}

export const validationError = (
  details: unknown,
  pesan = "Data tidak valid",
): AppError =>
  new AppError(pesan, 400, "VALIDATION_ERROR", details);

export const notFoundError = (
  pesan = "Resource tidak ditemukan",
): AppError =>
  new AppError(pesan, 404, "NOT_FOUND");

export const conflictError = (
  pesan = "Data sudah ada",
): AppError =>
  new AppError(pesan, 409, "CONFLICT");

export const forbiddenError = (
  pesan = "Anda tidak memiliki izin untuk mengakses resource ini",
): AppError =>
  new AppError(pesan, 403, "FORBIDDEN");

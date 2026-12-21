
/**
 * Pertemuan 12 — Kelas error aplikasi.
 * Sistem Informasi Manajemen Baloh Kopi Adhikari
 */

export type KodeError =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "CONFLICT"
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

// Error validasi data
export const validationError = (
  details: unknown,
  pesan = "Data tidak valid"
): AppError =>
  new AppError(pesan, 400, "VALIDATION_ERROR", details);

// Error data tidak ditemukan
export const notFoundError = (
  pesan = "Data tidak ditemukan"
): AppError =>
  new AppError(pesan, 404, "NOT_FOUND");

// Error data duplikat
export const conflictError = (
  pesan = "Data sudah ada"
): AppError =>
  new AppError(pesan, 409, "CONFLICT");

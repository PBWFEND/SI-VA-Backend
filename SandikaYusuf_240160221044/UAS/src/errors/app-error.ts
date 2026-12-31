/**
 * Kelas AppError terstandar & helper (Pertemuan 12).
 */

export type KodeError =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "TOO_MANY_REQUESTS"
  | "INTERNAL";

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: KodeError;
  readonly details?: unknown;
  readonly isOperational: boolean;

  constructor(
    message: string,
    statusCode: number,
    code: KodeError,
    details?: unknown,
    isOperational = true,
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = isOperational;
  }
}

export const validationError = (details?: unknown, pesan = "Data tidak valid"): AppError =>
  new AppError(pesan, 400, "VALIDATION_ERROR", details);

export const unauthorizedError = (pesan = "Akses ditolak: pengguna belum terautentikasi"): AppError =>
  new AppError(pesan, 401, "UNAUTHORIZED");

export const forbiddenError = (pesan = "Akses terlarang: Anda tidak memiliki izin"): AppError =>
  new AppError(pesan, 403, "FORBIDDEN");

export const notFoundError = (pesan = "Resource tidak ditemukan"): AppError =>
  new AppError(pesan, 404, "NOT_FOUND");

export const conflictError = (pesan = "Data sudah ada"): AppError =>
  new AppError(pesan, 409, "CONFLICT");

export const tooManyRequestsError = (pesan = "Terlalu banyak permintaan, silakan coba lagi nanti"): AppError =>
  new AppError(pesan, 429, "TOO_MANY_REQUESTS");

export const internalError = (pesan = "Terjadi kesalahan internal pada server"): AppError =>
  new AppError(pesan, 500, "INTERNAL", undefined, false);

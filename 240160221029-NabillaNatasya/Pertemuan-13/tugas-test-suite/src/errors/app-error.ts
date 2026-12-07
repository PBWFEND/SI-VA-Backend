/**
 * Pertemuan 12 — Kelas AppError dan factory error operasional terstruktur.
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
  readonly isOperational = true;

  constructor(statusCode: number, code: KodeError, message: string, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export const validationError = (message: string, details?: unknown) =>
  new AppError(400, "VALIDATION_ERROR", message, details);

export const unauthorizedError = (message: string = "Token tidak valid atau tidak ditemukan") =>
  new AppError(401, "UNAUTHORIZED", message);

export const forbiddenError = (
  message: string = "Anda tidak memiliki izin untuk mengakses endpoint ini"
) => new AppError(403, "FORBIDDEN", message);

export const notFoundError = (message: string = "Data tidak ditemukan") =>
  new AppError(404, "NOT_FOUND", message);

export const conflictError = (message: string, details?: unknown) =>
  new AppError(409, "CONFLICT", message, details);

export const tooManyRequestsError = (
  message: string = "Terlalu banyak permintaan, coba lagi nanti"
) => new AppError(429, "TOO_MANY_REQUESTS", message);

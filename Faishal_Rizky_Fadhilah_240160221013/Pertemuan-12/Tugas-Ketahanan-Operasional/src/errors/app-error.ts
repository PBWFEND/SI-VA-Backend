export type ErrorCode =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "CONFLICT"
  | "FORBIDDEN"
  | "INTERNAL";

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: ErrorCode;
  readonly details?: unknown;
  readonly isOperational = true;

  constructor(statusCode: number, code: ErrorCode, message: string, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export const validationError = (message: string, details?: unknown) =>
  new AppError(400, "VALIDATION_ERROR", message, details);

export const notFoundError = (message = "Data tidak ditemukan") =>
  new AppError(404, "NOT_FOUND", message);

export const conflictError = (message = "Data sudah terdaftar") =>
  new AppError(409, "CONFLICT", message);

// Kode error baru sesuai Latihan Individu §17.2
export const forbiddenError = (message = "Akses tidak diizinkan") =>
  new AppError(403, "FORBIDDEN", message);

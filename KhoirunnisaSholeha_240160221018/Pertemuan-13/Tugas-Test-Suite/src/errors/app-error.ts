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

export const validationError = (details?: unknown, message = "Data tidak valid"): AppError =>
  new AppError(message, 400, "VALIDATION_ERROR", details);

export const unauthorizedError = (message = "Autentikasi diperlukan"): AppError =>
  new AppError(message, 401, "UNAUTHORIZED");

export const forbiddenError = (
  message = "Anda tidak memiliki izin untuk mengakses resource ini",
): AppError => new AppError(message, 403, "FORBIDDEN");

export const notFoundError = (message = "Resource tidak ditemukan"): AppError =>
  new AppError(message, 404, "NOT_FOUND");

export const conflictError = (message = "Data sudah terdaftar"): AppError =>
  new AppError(message, 409, "CONFLICT");

export const tooManyRequestsError = (
  message = "Terlalu banyak permintaan, coba lagi nanti",
): AppError => new AppError(message, 429, "TOO_MANY_REQUESTS");

export const internalError = (message = "Terjadi kesalahan pada server"): AppError =>
  new AppError(message, 500, "INTERNAL", undefined, false);

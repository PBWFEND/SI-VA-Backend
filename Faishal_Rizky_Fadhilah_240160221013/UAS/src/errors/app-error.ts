export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMIT_EXCEEDED"
  | "PAYLOAD_TOO_LARGE"
  | "INTERNAL";

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: ErrorCode;
  readonly details?: string[];
  readonly isOperational = true;

  constructor(statusCode: number, code: ErrorCode, message: string, details?: string[]) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export const validationError = (message = "Validasi gagal", details?: string[]) =>
  new AppError(400, "VALIDATION_ERROR", message, details);

export const unauthorizedError = (message = "Autentikasi diperlukan") =>
  new AppError(401, "UNAUTHORIZED", message);

export const forbiddenError = (message = "Akses ditolak: role tidak memiliki izin") =>
  new AppError(403, "FORBIDDEN", message);

export const notFoundError = (message = "Resource tidak ditemukan") =>
  new AppError(404, "NOT_FOUND", message);

export const conflictError = (message = "Data sudah terdaftar") =>
  new AppError(409, "CONFLICT", message);

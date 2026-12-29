export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "PAYLOAD_TOO_LARGE"
  | "TOO_MANY_REQUESTS"
  | "DATABASE_ERROR"
  | "INTERNAL_ERROR";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: ErrorCode;
  public readonly details?: unknown;

  constructor(
    statusCode: number,
    code: ErrorCode,
    message: string,
    details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export const validationError = (message: string, details?: unknown): AppError =>
  new AppError(400, "VALIDATION_ERROR", message, details);

export const unauthorizedError = (message = "Autentikasi diperlukan atau token tidak valid"): AppError =>
  new AppError(401, "UNAUTHORIZED", message);

export const forbiddenError = (message = "Anda tidak memiliki izin untuk mengakses resource ini"): AppError =>
  new AppError(403, "FORBIDDEN", message);

export const notFoundError = (message = "Data tidak ditemukan"): AppError =>
  new AppError(404, "NOT_FOUND", message);

export const conflictError = (message = "Data bertentangan dengan data yang sudah ada"): AppError =>
  new AppError(409, "CONFLICT", message);

export const tooManyRequestsError = (message = "Terlalu banyak permintaan, coba lagi nanti"): AppError =>
  new AppError(429, "TOO_MANY_REQUESTS", message);

export type ErrorCode =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "CONFLICT"
  | "DATABASE_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "PAYLOAD_TOO_LARGE"
  | "TOO_MANY_REQUESTS"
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

export class NotFoundError extends AppError {
  constructor(message = "Data absensi tidak ditemukan") {
    super(404, "NOT_FOUND", message);
    this.name = "NotFoundError";
  }
}

export const validationError = (message: string, details?: unknown): AppError =>
  new AppError(400, "VALIDATION_ERROR", message, details);

export const unauthorizedError = (message = "Autentikasi diperlukan"): AppError =>
  new AppError(401, "UNAUTHORIZED", message);

export const forbiddenError = (
  message = "Anda tidak memiliki izin untuk melakukan tindakan ini",
): AppError => new AppError(403, "FORBIDDEN", message);

export const notFoundError = (message = "Data absensi tidak ditemukan"): NotFoundError =>
  new NotFoundError(message);

export const conflictError = (message = "Data bertentangan dengan data yang sudah ada"): AppError =>
  new AppError(409, "CONFLICT", message);

export type KodeError =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "PAYLOAD_TOO_LARGE"
  | "RATE_LIMITED"
  | "INTERNAL";

/**
 * Kelas error operasional aplikasi dengan status HTTP, kode stabil, dan detail opsional.
 */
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
    isOperational = true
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
  details?: unknown,
  pesan = "Data tidak valid"
): AppError => new AppError(pesan, 400, "VALIDATION_ERROR", details);

export const unauthorizedError = (
  pesan = "Autentikasi diperlukan atau kredensial tidak valid"
): AppError => new AppError(pesan, 401, "UNAUTHORIZED");

export const forbiddenError = (
  pesan = "Anda tidak memiliki izin untuk endpoint ini"
): AppError => new AppError(pesan, 403, "FORBIDDEN");

export const notFoundError = (
  pesan = "Resource tidak ditemukan"
): AppError => new AppError(pesan, 404, "NOT_FOUND");

export const conflictError = (
  pesan = "Data sudah terdaftar"
): AppError => new AppError(pesan, 409, "CONFLICT");

export type KodeError =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "TOO_MANY_REQUESTS"
  | "SERVICE_UNAVAILABLE"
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
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export const validationError = (details: unknown, pesan = "Data tidak valid"): AppError =>
  new AppError(pesan, 400, "VALIDATION_ERROR", details);

export const unauthorizedError = (pesan = "Autentikasi diperlukan"): AppError =>
  new AppError(pesan, 401, "UNAUTHORIZED");

export const forbiddenError = (
  pesan = "Kamu tidak memiliki izin untuk mengakses endpoint ini",
): AppError => new AppError(pesan, 403, "FORBIDDEN");

export const notFoundError = (pesan = "Resource tidak ditemukan"): AppError =>
  new AppError(pesan, 404, "NOT_FOUND");

export const conflictError = (pesan = "Data sudah ada"): AppError =>
  new AppError(pesan, 409, "CONFLICT");

export const tooManyRequestsError = (
  pesan = "Terlalu banyak permintaan. Silakan coba lagi nanti.",
): AppError => new AppError(pesan, 429, "TOO_MANY_REQUESTS");

export const serviceUnavailableError = (
  pesan = "Layanan belum siap menerima trafik",
): AppError => new AppError(pesan, 503, "SERVICE_UNAVAILABLE");

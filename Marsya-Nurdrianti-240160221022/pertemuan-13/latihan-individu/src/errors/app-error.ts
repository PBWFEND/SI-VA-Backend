export type KodeError =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "CONFLICT"
  | "INTERNAL_ERROR";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: KodeError;
  public readonly details?: unknown;

  constructor(
    statusCode: number,
    code: KodeError,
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

export const notFoundError = (message = "Buku tidak ditemukan"): AppError =>
  new AppError(404, "NOT_FOUND", message);

export const conflictError = (
  message = "Data buku bertentangan dengan data yang sudah ada",
): AppError => new AppError(409, "CONFLICT", message);

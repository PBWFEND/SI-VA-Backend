export type KodeError =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "CONFLICT"
  | "INTERNAL";

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: KodeError;
  readonly details?: string[];

  constructor(
    pesan: string,
    statusCode: number,
    code: KodeError,
    details?: string[],
  ) {
    super(pesan);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export const validationError = (
  details: string[],
  pesan = "Data tidak valid",
): AppError => new AppError(pesan, 400, "VALIDATION_ERROR", details);

export const notFoundError = (
  pesan = "Resource tidak ditemukan",
): AppError => new AppError(pesan, 404, "NOT_FOUND");

export const conflictError = (
  pesan = "Data buku sudah tersedia",
): AppError => new AppError(pesan, 409, "CONFLICT");

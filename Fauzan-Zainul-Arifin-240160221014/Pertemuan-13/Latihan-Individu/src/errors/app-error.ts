export type KodeError = "VALIDATION_ERROR" | "NOT_FOUND" | "CONFLICT" | "INTERNAL";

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
  }
}

export const validationError = (details: unknown, pesan = "Data tidak valid"): AppError =>
  new AppError(pesan, 400, "VALIDATION_ERROR", details);

export const notFoundError = (pesan = "Resource tidak ditemukan"): AppError =>
  new AppError(pesan, 404, "NOT_FOUND");

// Latihan 3: pesan conflictError diubah untuk membuktikan test tetap lulus karena memakai code CONFLICT
export const conflictError = (pesan = "Entri buku duplikat terdeteksi pada katalog"): AppError =>
  new AppError(pesan, 409, "CONFLICT");

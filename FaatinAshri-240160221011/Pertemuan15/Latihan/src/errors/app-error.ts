/**
 * Pertemuan 15 — Kelas error aplikasi.
 * Tujuan: menjaga bentuk error yang sama setelah aplikasi dipindahkan ke
 *         lingkungan production.
 * Cara menjalankan: diimpor oleh validasi, service, controller, dan error handler.
 * Contoh pengujian: GET /api/buku/999 menghasilkan kode NOT_FOUND.
 */

/** Kode error yang menjadi bagian kontrak API. */
export type KodeError = "VALIDATION_ERROR" | "NOT_FOUND" | "CONFLICT" | "INTERNAL";

/** AppError memisahkan kegagalan yang diperkirakan dari bug yang tidak terduga. */
export class AppError extends Error {
  readonly statusCode: number;
  readonly code: KodeError;
  readonly details?: unknown;

  /** Menyimpan status HTTP, kode stabil, dan detail yang akan dipetakan oleh error handler. */
  constructor(pesan: string, statusCode: number, code: KodeError, details?: unknown) {
    super(pesan);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

/** Kesalahan masukan client; `details` berisi daftar field yang perlu diperbaiki. */
export const validationError = (details: unknown, pesan = "Data tidak valid"): AppError =>
  new AppError(pesan, 400, "VALIDATION_ERROR", details);

/** Resource tidak ditemukan. */
export const notFoundError = (pesan = "Resource tidak ditemukan"): AppError =>
  new AppError(pesan, 404, "NOT_FOUND");

/** Bentrok data; status 409 memberi tahu client bahwa data sudah ada. */
export const conflictError = (pesan = "Data sudah ada"): AppError =>
  new AppError(pesan, 409, "CONFLICT");

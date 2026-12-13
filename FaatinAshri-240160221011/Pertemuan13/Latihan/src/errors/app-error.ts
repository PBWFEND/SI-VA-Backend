/**
 * Pertemuan 13 — Kelas error aplikasi.
 * Tujuan: menyediakan bentuk error yang dapat diprediksi oleh test maupun client,
 *         yaitu status HTTP, kode yang stabil, dan detail opsional.
 * Cara menjalankan: diimpor oleh validasi, service, controller, dan error handler.
 * Contoh pengujian: unit test memeriksa `conflictError()` menghasilkan status 409.
 */

/** Kode error dipakai sebagai assertion karena tidak berubah saat pesan disunting. */
export type KodeError = "VALIDATION_ERROR" | "NOT_FOUND" | "CONFLICT" | "INTERNAL";

/**
 * AppError memisahkan kegagalan yang diperkirakan dari bug yang tidak terduga.
 * Test bergantung pada `code`, bukan pada teks pesan yang bebas diubah.
 */
export class AppError extends Error {
  readonly statusCode: number;
  readonly code: KodeError;
  readonly details?: unknown;

  constructor(pesan: string, statusCode: number, code: KodeError, details?: unknown) {
    super(pesan);
    // Nama kelas ditetapkan ulang supaya stack trace menyebut AppError, bukan Error.
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

/** Kesalahan masukan client; `details` memuat daftar `field` yang perlu diperbaiki. */
export const validationError = (details: unknown, pesan = "Data tidak valid"): AppError =>
  new AppError(pesan, 400, "VALIDATION_ERROR", details);

/** Resource tidak ditemukan; dipakai service agar controller tidak memilih status sendiri. */
export const notFoundError = (pesan = "Resource tidak ditemukan"): AppError =>
  new AppError(pesan, 404, "NOT_FOUND");

/** Bentrok data; status 409 memberi tahu client bahwa data sudah ada. */
export const conflictError = (pesan = "Data sudah ada"): AppError =>
  new AppError(pesan, 409, "CONFLICT");

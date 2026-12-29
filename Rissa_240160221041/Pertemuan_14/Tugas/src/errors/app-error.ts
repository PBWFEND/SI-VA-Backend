/**
 * Pertemuan 14 — Kelas error aplikasi.
 * Tujuan: menyediakan bentuk error yang sama seperti pada Pertemuan 13, sehingga
 *         dokumentasi OpenAPI dapat merujuk kode error yang stabil.
 * Cara menjalankan: diimpor oleh validasi, service, controller, dan error handler.
 * Contoh pengujian: GET /api/buku/999 menghasilkan kode NOT_FOUND pada response.
 */

/** Kode error menjadi bagian dari kontrak yang ditulis pada dokumentasi. */
export type KodeError = "VALIDATION_ERROR" | "NOT_FOUND" | "CONFLICT" | "INTERNAL"; 

/**
 * AppError memisahkan kegagalan yang diperkirakan dari bug yang tidak terduga.
 * Client membaca `code`, bukan terjemahan pada `message`, ketika menentukan tindakan.
 */
export class AppError extends Error {
  readonly statusCode: number;
  readonly code: KodeError;
  readonly details?: unknown; 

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

/** Resource tidak ditemukan; status ini dicantumkan pada dokumentasi endpoint detail. */
export const notFoundError = (pesan = "Resource tidak ditemukan"): AppError =>
  new AppError(pesan, 404, "NOT_FOUND");

/** Bentrok data; status 409 memberi tahu client bahwa data sudah ada. */
export const conflictError = (pesan = "Data sudah ada"): AppError =>
  new AppError(pesan, 409, "CONFLICT");
/**
 * Modul implementasi Latihan 1–5 P13 (§19.1–19.5):
 * Mengemas helper aplikasi, validasi stok mutasi sementara, dan pengecekan kontrak `code`
 * terpisah dari file test.
 */
export { app, resetStore } from "../../Tugas-Test-Suite-Endpoint-Utama/app.ts";
export { validasiBukuBaru } from "../../Tugas-Test-Suite-Endpoint-Utama/src/validation/buku.validation.ts";

export const cekKontrakConflict = (resBody: { code: string; message: string }) =>
  resBody.code === "CONFLICT";

export const validasiSementaraStokPositif = (stok: number) =>
  Number.isInteger(stok) && stok > 0;

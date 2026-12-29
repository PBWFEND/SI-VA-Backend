/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

export const dokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "SaranaKampus API",
    version: "1.0.0",
    description: "Dokumentasi OpenAPI 3.1.0 untuk API Inventaris & Peminjaman Alat Kampus (Imam Abdillah Aulia — 240160221016 — SI-VA).",
  },
  paths: {
    "/health": {
      get: { summary: "Cek kesehatan layanan", responses: { "200": { description: "Layanan aktif" } } },
    },
    "/api/alat": {
      get: { summary: "Daftar inventaris alat", responses: { "200": { description: "Daftar alat" } } },
      post: { summary: "Tambah alat baru", responses: { "201": { description: "Berhasil dibuat" }, "400": { description: "Input tidak valid" } } },
    },
    "/api/alat/{id}": {
      get: { summary: "Detail satu alat", responses: { "200": { description: "Ditemukan" }, "404": { description: "Tidak ditemukan" } } },
      delete: { summary: "Hapus satu alat", responses: { "204": { description: "Berhasil dihapus" }, "404": { description: "Tidak ditemukan" } } },
    },
  },
};

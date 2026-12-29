/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

export const dokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "RuangLab Kampus API",
    version: "1.0.0",
    description: "Dokumentasi OpenAPI 3.1.0 untuk API Reservasi Ruang & Laboratorium Kampus (Muhamad Khotim Mubarok — 240160221024 — SI-VA).",
  },
  paths: {
    "/health": {
      get: { summary: "Cek kesehatan layanan", responses: { "200": { description: "Layanan aktif" } } },
    },
    "/api/ruang": {
      get: { summary: "Daftar ruang & laboratorium", responses: { "200": { description: "Daftar ruang" } } },
      post: { summary: "Tambah ruang baru", responses: { "201": { description: "Berhasil dibuat" }, "400": { description: "Input tidak valid" } } },
    },
    "/api/ruang/{id}": {
      get: { summary: "Detail satu ruang", responses: { "200": { description: "Ditemukan" }, "404": { description: "Tidak ditemukan" } } },
      delete: { summary: "Hapus satu ruang", responses: { "204": { description: "Berhasil dihapus" }, "404": { description: "Tidak ditemukan" } } },
    },
  },
};

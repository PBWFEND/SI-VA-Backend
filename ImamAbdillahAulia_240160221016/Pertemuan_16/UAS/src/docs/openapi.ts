/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

export const dokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "SaranaKampus API (UAS)",
    version: "1.0.0",
    description: "Final Project UAS Pemrograman Web Backend — Imam Abdillah Aulia (240160221016, SI-VA).",
  },
  paths: {
    "/health": { get: { summary: "Liveness check", responses: { "200": { description: "OK" } } } },
    "/ready": { get: { summary: "Readiness check", responses: { "200": { description: "Siap" } } } },
    "/api/alat": {
      get: { summary: "Ambil semua alat", responses: { "200": { description: "Daftar alat" } } },
      post: { summary: "Tambah alat baru", responses: { "201": { description: "Dibuat" }, "400": { description: "Tidak valid" } } },
    },
    "/api/alat/{id}": {
      get: { summary: "Ambil detail alat", responses: { "200": { description: "Ditemukan" }, "404": { description: "Tidak ditemukan" } } },
    },
    "/api/peminjaman": {
      get: { summary: "Daftar peminjaman alat", responses: { "200": { description: "Daftar peminjaman" } } },
    },
  },
};

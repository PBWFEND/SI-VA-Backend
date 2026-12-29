/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

export const dokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "RuangLab Kampus API (UAS)",
    version: "1.0.0",
    description: "Final Project UAS Pemrograman Web Backend — Muhamad Khotim Mubarok (240160221024, SI-VA).",
  },
  paths: {
    "/health": { get: { summary: "Liveness check", responses: { "200": { description: "OK" } } } },
    "/ready": { get: { summary: "Readiness check", responses: { "200": { description: "Siap" } } } },
    "/api/ruang": {
      get: { summary: "Ambil semua ruang", responses: { "200": { description: "Daftar ruang" } } },
      post: { summary: "Tambah ruang baru", responses: { "201": { description: "Dibuat" }, "400": { description: "Tidak valid" } } },
    },
    "/api/ruang/{id}": {
      get: { summary: "Ambil detail ruang", responses: { "200": { description: "Ditemukan" }, "404": { description: "Tidak ditemukan" } } },
    },
    "/api/reservasi": {
      get: { summary: "Daftar reservasi ruang", responses: { "200": { description: "Daftar reservasi" } } },
      post: { summary: "Buat reservasi baru", responses: { "201": { description: "Reservasi dibuat" }, "400": { description: "Tidak valid" } } },
    },
  },
};

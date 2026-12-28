export const dokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "API E-Warung Kampus — UAS (Eka Barreeq Ibrahim)",
    version: "1.0.0",
    description: "Final Project Backend (NIM: 240160221010, Kelas: SI-VA).",
  },
  servers: [{ url: "http://localhost:3016", description: "Server UAS Lokal" }],
  paths: {
    "/health": { get: { summary: "Liveness check", responses: { "200": { description: "Hidup" } } } },
    "/ready": { get: { summary: "Readiness check (DB)", responses: { "200": { description: "Siap" }, "503": { description: "Belum siap" } } } },
    "/api/menu": {
      get: { summary: "Daftar menu", responses: { "200": { description: "OK" } } },
      post: { summary: "Tambah menu", responses: { "201": { description: "Dibuat" }, "400": { description: "Validasi gagal" }, "409": { description: "Duplikat" } } },
    },
    "/api/menu/{id}": {
      get: { summary: "Detail menu", responses: { "200": { description: "OK" }, "404": { description: "Tidak ditemukan" } } },
      delete: { summary: "Hapus menu", responses: { "204": { description: "Terhapus" }, "404": { description: "Tidak ditemukan" } } },
    },
  },
};

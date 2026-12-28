/**
 * Pertemuan 5 — Solusi Lengkap Latihan Individu (API Mahasiswa)
 * Nama  : Eka Barreeq Ibrahim
 * NIM   : 240160221010
 * Kelas : SI-VA
 *
 * Jalankan: node latihan.js (port 3007)
 */

import express from "express";

const app = express();
app.disable("x-powered-by");
app.use(express.json());

const mahasiswa = [
  { nim: "240160221010", nama: "Eka Barreeq Ibrahim", prodi: "Sistem Informasi", angkatan: 2024 },
  { nim: "F1D022002", nama: "Ani Lestari", prodi: "Sistem Informasi", angkatan: 2023 },
];

const sendSuccess = (response, statusCode, message, data) =>
  response.status(statusCode).json({ success: true, message, data });

const sendError = (response, statusCode, message) =>
  response.status(statusCode).json({ success: false, message });

// 1. Middleware logger
app.use((request, response, next) => {
  console.log(`[${new Date().toISOString()}] ${request.method} ${request.originalUrl}`);
  next();
});

// 2. GET /mahasiswa + filter (?prodi=... & ?angkatan=...)
app.get("/mahasiswa", (request, response) => {
  const { prodi, angkatan } = request.query;
  const data = mahasiswa.filter((item) => {
    const cocokProdi =
      prodi === undefined || item.prodi.toLowerCase() === String(prodi).toLowerCase();
    const cocokAngkatan = angkatan === undefined || item.angkatan === Number(angkatan);
    return cocokProdi && cocokAngkatan;
  });
  return sendSuccess(response, 200, "Data mahasiswa berhasil diambil", data);
});

// 3. GET /mahasiswa/:nim
app.get("/mahasiswa/:nim", (request, response) => {
  const item = mahasiswa.find(({ nim }) => nim === request.params.nim);
  if (!item) return sendError(response, 404, "Mahasiswa tidak ditemukan");
  return sendSuccess(response, 200, "Detail mahasiswa berhasil diambil", item);
});

// 4. POST /mahasiswa
app.post("/mahasiswa", (request, response) => {
  const { nim, nama, prodi, angkatan } = request.body || {};
  if (!nim || !nama || !prodi || !angkatan) {
    return sendError(response, 400, "Field nim, nama, prodi, dan angkatan wajib diisi");
  }
  const baru = { nim, nama, prodi, angkatan: Number(angkatan) };
  mahasiswa.push(baru);
  return sendSuccess(response, 201, "Mahasiswa berhasil ditambahkan", baru);
});

// 5. PATCH /mahasiswa/:nim
app.patch("/mahasiswa/:nim", (request, response) => {
  const item = mahasiswa.find(({ nim }) => nim === request.params.nim);
  if (!item) return sendError(response, 404, "Mahasiswa tidak ditemukan");
  Object.assign(item, request.body);
  return sendSuccess(response, 200, "Mahasiswa berhasil diperbarui", item);
});

// 6. DELETE /mahasiswa/:nim (204)
app.delete("/mahasiswa/:nim", (request, response) => {
  const index = mahasiswa.findIndex(({ nim }) => nim === request.params.nim);
  if (index === -1) return sendError(response, 404, "Mahasiswa tidak ditemukan");
  mahasiswa.splice(index, 1);
  return response.status(204).send();
});

app.listen(3007, () => {
  console.log("Latihan REST API berjalan di http://localhost:3007");
});
/**
 * Pertemuan 4 — Solusi Lengkap Latihan Individu (API Buku)
 * Nama  : Eka Barreeq Ibrahim
 * NIM   : 240160221010
 * Kelas : SI-VA
 *
 * Jalankan: node latihan.js (port 3005)
 */

import express from "express";

const app = express();
app.disable("x-powered-by");
const port = 3005;

const buku = [
  { id: 1, judul: "Belajar Node.js", penulis: "Andi", tersedia: true },
  { id: 2, judul: "Dasar Express.js", penulis: "Budi", tersedia: false },
];
let nextId = 3;

app.use(express.json());

// 1. Middleware logger
app.use((request, response, next) => {
  console.log(`[${new Date().toISOString()}] ${request.method} ${request.originalUrl}`);
  next();
});

// 2. GET /buku + query filter (?tersedia=true / false)
app.get("/buku", (request, response) => {
  const { tersedia } = request.query;
  const data =
    tersedia === undefined
      ? buku
      : buku.filter((item) => String(item.tersedia) === String(tersedia));

  return response.status(200).json({ success: true, total: data.length, data });
});

// 3. GET /buku/:id (404 jika tidak ditemukan)
app.get("/buku/:id", (request, response) => {
  const item = buku.find(({ id }) => id === Number(request.params.id));

  if (!item) {
    return response.status(404).json({ success: false, message: "Buku tidak ditemukan" });
  }

  return response.status(200).json({ success: true, data: item });
});

// 4. POST /buku (wajib judul dan penulis)
app.post("/buku", (request, response) => {
  const { judul, penulis, tersedia = true } = request.body || {};

  if (!judul || !penulis) {
    return response.status(400).json({
      success: false,
      message: "Field 'judul' dan 'penulis' wajib diisi",
    });
  }

  const baru = { id: nextId++, judul, penulis, tersedia: Boolean(tersedia) };
  buku.push(baru);
  return response.status(201).json({ success: true, data: baru });
});

// 5. Handler 404
app.use((request, response) => {
  return response.status(404).json({
    success: false,
    message: `Endpoint ${request.method} ${request.originalUrl} tidak ditemukan`,
  });
});

app.listen(port, () => {
  console.log(`Latihan P4 berjalan di http://localhost:${port}`);
});
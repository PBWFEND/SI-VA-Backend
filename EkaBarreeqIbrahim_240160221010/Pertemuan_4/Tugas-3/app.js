/**
 * Pertemuan 4 — Express.js Dasar (Konfigurasi Aplikasi E-Warung Kampus)
 * Nama  : Eka Barreeq Ibrahim
 * NIM   : 240160221010
 * Kelas : SI-VA
 */

import express from "express";

const app = express();
app.disable("x-powered-by");

// Data sementara di memori
const menu = [
  { id: 1, nama: "Nasi Goreng Kampus", kategori: "makanan", harga: 15000, stok: 20 },
  { id: 2, nama: "Mie Ayam Bakso", kategori: "makanan", harga: 12000, stok: 0 },
  { id: 3, nama: "Es Teh Manis", kategori: "minuman", harga: 5000, stok: 15 },
];
let nextId = 4;

// 1. Middleware parser JSON (harus sebelum route POST)
app.use(express.json());

// 2. Middleware logger
app.use((request, response, next) => {
  console.log(`[${new Date().toISOString()}] ${request.method} ${request.originalUrl}`);
  next();
});

// 3. Route informasi aplikasi
app.get("/", (request, response) => {
  response.status(200).json({
    success: true,
    message: "API E-Warung Kampus — Pertemuan 4 (Express.js)",
    author: "Eka Barreeq Ibrahim (240160221010)",
    endpoints: [
      "GET /",
      "GET /health",
      "GET /menu",
      "GET /menu?kategori=makanan&tersedia=true",
      "GET /menu/:id",
      "POST /menu",
    ],
  });
});

// 4. Route health check
app.get("/health", (request, response) => {
  response.status(200).json({ success: true, status: "up" });
});

// 5. GET /menu — daftar menu + filter query parameter (?kategori= & ?tersedia=)
app.get("/menu", (request, response) => {
  const { kategori, tersedia } = request.query;
  let hasil = menu;

  if (kategori) {
    hasil = hasil.filter(
      (item) => item.kategori.toLowerCase() === String(kategori).toLowerCase()
    );
  }

  if (tersedia !== undefined) {
    const wajibTersedia = String(tersedia).toLowerCase() === "true";
    hasil = hasil.filter((item) => (item.stok > 0) === wajibTersedia);
  }

  return response.status(200).json({
    success: true,
    total: hasil.length,
    data: hasil,
  });
});

// 6. GET /menu/:id — detail satu menu (route parameter)
app.get("/menu/:id", (request, response) => {
  const item = menu.find((m) => m.id === Number(request.params.id));

  if (!item) {
    return response.status(404).json({
      success: false,
      message: `Menu dengan id ${request.params.id} tidak ditemukan`,
    });
  }

  return response.status(200).json({
    success: true,
    data: item,
  });
});

// 7. POST /menu — tambah menu baru
app.post("/menu", (request, response) => {
  const { nama, kategori, harga, stok } = request.body || {};

  if (!nama || !kategori || harga === undefined || stok === undefined) {
    return response.status(400).json({
      success: false,
      message: "Field 'nama', 'kategori', 'harga', dan 'stok' wajib diisi",
    });
  }

  const baru = {
    id: nextId++,
    nama,
    kategori,
    harga: Number(harga),
    stok: Number(stok),
  };
  menu.push(baru);

  return response.status(201).json({
    success: true,
    message: "Menu berhasil ditambahkan",
    data: baru,
  });
});

// 8. Handler 404 (diletakkan setelah semua route valid)
app.use((request, response) => {
  response.status(404).json({
    success: false,
    message: `Endpoint ${request.method} ${request.originalUrl} tidak ditemukan`,
  });
});

// 9. Error middleware (wajib 4 parameter, paling bawah)
app.use((error, request, response, next) => {
  console.error("Kesalahan aplikasi:", error.message);
  response.status(500).json({
    success: false,
    message: "Terjadi kesalahan pada server",
  });
});

export default app;
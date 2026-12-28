/**
 * Pertemuan 5 — RESTful API dengan Express.js (E-Warung Kampus)
 * Nama  : Eka Barreeq Ibrahim
 * NIM   : 240160221010
 * Kelas : SI-VA
 */

import express from "express";

const app = express();
app.disable("x-powered-by");
app.use(express.json());

// Database sementara di memori
let menu = [
  { id: 1, nama: "Nasi Goreng Kampus", kategori: "makanan", harga: 15000, stok: 20 },
  { id: 2, nama: "Mie Ayam Bakso", kategori: "makanan", harga: 12000, stok: 0 },
  { id: 3, nama: "Es Teh Manis", kategori: "minuman", harga: 5000, stok: 15 },
];
let nextId = 4;

// Helper response JSON konsisten
const sendSuccess = (response, statusCode, message, data) => {
  return response.status(statusCode).json({ success: true, message, data });
};

const sendError = (response, statusCode, message, details = undefined) => {
  return response
    .status(statusCode)
    .json({ success: false, message, ...(details && { details }) });
};

// Middleware logger
app.use((request, response, next) => {
  console.log(`[${new Date().toISOString()}] ${request.method} ${request.originalUrl}`);
  next();
});

// Validasi input terstruktur (allowlist field & tipe data)
const validateMenu = (payload = {}, partial = false) => {
  const errors = [];
  const requiredFields = ["nama", "kategori", "harga", "stok"];

  if (!partial) {
    for (const field of requiredFields) {
      if (payload[field] === undefined) {
        errors.push(`Field '${field}' wajib diisi`);
      }
    }
  }

  if (payload.nama !== undefined && (typeof payload.nama !== "string" || payload.nama.trim() === "")) {
    errors.push("nama harus berupa string yang tidak kosong");
  }
  if (payload.kategori !== undefined && !["makanan", "minuman", "snack"].includes(payload.kategori)) {
    errors.push("kategori harus salah satu dari: makanan, minuman, snack");
  }
  if (payload.harga !== undefined && (!Number.isInteger(payload.harga) || payload.harga <= 0)) {
    errors.push("harga harus bilangan bulat lebih dari 0");
  }
  if (payload.stok !== undefined && (!Number.isInteger(payload.stok) || payload.stok < 0)) {
    errors.push("stok harus bilangan bulat minimal 0");
  }

  return errors;
};

// Route info & health
app.get("/", (request, response) => {
  return sendSuccess(response, 200, "RESTful API E-Warung Kampus — Pertemuan 5", {
    author: "Eka Barreeq Ibrahim (240160221010)",
    resource: "menu",
    endpoints: [
      "GET /menu",
      "GET /menu?kategori=makanan&minStok=1&maxHarga=15000",
      "GET /menu/:id",
      "POST /menu",
      "PUT /menu/:id",
      "PATCH /menu/:id",
      "DELETE /menu/:id",
    ],
  });
});

app.get("/health", (request, response) => {
  return sendSuccess(response, 200, "API berjalan", { status: "up" });
});

// 1. GET /menu — Collection + filter query parameter (kategori, minStok, maxHarga)
app.get("/menu", (request, response) => {
  const { kategori, minStok, maxHarga } = request.query;

  if (minStok !== undefined && Number.isNaN(Number(minStok))) {
    return sendError(response, 400, "Query parameter 'minStok' harus berupa angka");
  }
  if (maxHarga !== undefined && Number.isNaN(Number(maxHarga))) {
    return sendError(response, 400, "Query parameter 'maxHarga' harus berupa angka");
  }

  const data = menu.filter((item) => {
    const cocokKategori =
      kategori === undefined || item.kategori.toLowerCase() === String(kategori).toLowerCase();
    const cocokStok = minStok === undefined || item.stok >= Number(minStok);
    const cocokHarga = maxHarga === undefined || item.harga <= Number(maxHarga);
    return cocokKategori && cocokStok && cocokHarga;
  });

  return sendSuccess(response, 200, "Daftar menu berhasil diambil", {
    total: data.length,
    data,
  });
});

// 2. GET /menu/:id — Detail satu menu
app.get("/menu/:id", (request, response) => {
  const id = Number(request.params.id);
  const item = menu.find((m) => m.id === id);
  if (!item) return sendError(response, 404, `Menu dengan id ${request.params.id} tidak ditemukan`);
  return sendSuccess(response, 200, "Detail menu berhasil diambil", item);
});

// 3. POST /menu — Tambah menu baru (201)
app.post("/menu", (request, response) => {
  const errors = validateMenu(request.body, false);
  if (errors.length > 0) return sendError(response, 400, "Data menu tidak valid", errors);

  const { nama, kategori, harga, stok } = request.body;
  const baru = { id: nextId++, nama: nama.trim(), kategori, harga, stok };
  menu.push(baru);
  return sendSuccess(response, 201, "Menu berhasil dibuat", baru);
});

// 4. PUT /menu/:id — Ganti seluruh data menu (200)
app.put("/menu/:id", (request, response) => {
  const index = menu.findIndex((m) => m.id === Number(request.params.id));
  if (index === -1) return sendError(response, 404, `Menu dengan id ${request.params.id} tidak ditemukan`);

  const errors = validateMenu(request.body, false);
  if (errors.length > 0) return sendError(response, 400, "Data menu tidak valid", errors);

  const { nama, kategori, harga, stok } = request.body;
  menu[index] = { id: menu[index].id, nama: nama.trim(), kategori, harga, stok };
  return sendSuccess(response, 200, "Menu berhasil diganti", menu[index]);
});

// 5. PATCH /menu/:id — Ubah sebagian field menu (200)
app.patch("/menu/:id", (request, response) => {
  const item = menu.find((m) => m.id === Number(request.params.id));
  if (!item) return sendError(response, 404, `Menu dengan id ${request.params.id} tidak ditemukan`);

  const errors = validateMenu(request.body, true);
  if (errors.length > 0) return sendError(response, 400, "Data perubahan tidak valid", errors);

  const allowed = ["nama", "kategori", "harga", "stok"];
  for (const field of allowed) {
    if (request.body[field] !== undefined) {
      item[field] = field === "nama" ? request.body[field].trim() : request.body[field];
    }
  }
  return sendSuccess(response, 200, "Menu berhasil diperbarui", item);
});

// 6. DELETE /menu/:id — Hapus menu tanpa body (204)
app.delete("/menu/:id", (request, response) => {
  const index = menu.findIndex((m) => m.id === Number(request.params.id));
  if (index === -1) return sendError(response, 404, `Menu dengan id ${request.params.id} tidak ditemukan`);

  menu.splice(index, 1);
  return response.status(204).send();
});

// Handler 404 & Error middleware
app.use((request, response) => {
  return sendError(response, 404, `Endpoint ${request.method} ${request.originalUrl} tidak ditemukan`);
});

app.use((error, request, response, next) => {
  console.error("Kesalahan aplikasi:", error.message);
  return sendError(response, 500, "Terjadi kesalahan pada server");
});

export default app;
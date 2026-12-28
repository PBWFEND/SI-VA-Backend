/**
 * Pertemuan 6 — Tugas 4: Database dan ORM Prisma untuk REST API
 * Domain   : E-Warung Kampus (resource: menu)
 * Nama     : Eka Barreeq Ibrahim
 * NIM      : 240160221010
 * Kelas    : SI-VA
 *
 * Jalankan:
 *   npx prisma@7 migrate dev --name init
 *   npx prisma@7 generate
 *   npm start
 */

import express, { type Request, type Response } from "express";
import { prisma } from "./client.ts";

const app = express();
app.disable("x-powered-by");
app.use(express.json());

const sendSuccess = (response: Response, statusCode: number, message: string, data: unknown) => {
  return response.status(statusCode).json({ success: true, message, data });
};

const sendError = (response: Response, statusCode: number, message: string, details?: unknown) => {
  return response.status(statusCode).json({ success: false, message, ...(details ? { details } : {}) });
};

const parseId = (raw: string | string[] | undefined): number | null => {
  if (typeof raw !== "string" || !/^\d+$/.test(raw)) return null;
  const parsed = Number(raw);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
};

// Middleware logger request masuk
app.use((request: Request, _response: Response, next: () => void) => {
  console.log(`[${new Date().toISOString()}] ${request.method} ${request.originalUrl}`);
  next();
});

// GET / — info API & identitas
app.get("/", (_request: Request, response: Response) => {
  return sendSuccess(response, 200, "E-Warung Kampus API — Pertemuan 6 (Express + Prisma ORM)", {
    author: "Eka Barreeq Ibrahim",
    nim: "240160221010",
    kelas: "SI-VA",
    resource: "menu",
    endpoints: [
      "GET /health",
      "GET /menu",
      "GET /menu?kategori=makanan&tersedia=true&maxHarga=20000",
      "GET /menu/:id",
      "POST /menu",
      "PATCH /menu/:id",
      "DELETE /menu/:id",
    ],
  });
});

// GET /health — cek status server & koneksi database
app.get("/health", async (_request: Request, response: Response) => {
  await prisma.$queryRaw`SELECT 1`;
  return sendSuccess(response, 200, "API dan database berjalan", { status: "up" });
});

// GET /menu — daftar menu dengan filter opsional (kategori, tersedia, maxHarga, search)
app.get("/menu", async (request: Request, response: Response) => {
  const kategori =
    typeof request.query.kategori === "string" && request.query.kategori.trim() !== ""
      ? request.query.kategori.trim().toLowerCase()
      : undefined;

  const tersediaRaw = typeof request.query.tersedia === "string" ? request.query.tersedia : undefined;
  let tersedia: boolean | undefined;
  if (tersediaRaw === "true") tersedia = true;
  if (tersediaRaw === "false") tersedia = false;

  const maxHargaRaw = typeof request.query.maxHarga === "string" ? Number(request.query.maxHarga) : undefined;
  const maxHarga = maxHargaRaw !== undefined && Number.isFinite(maxHargaRaw) && maxHargaRaw >= 0
    ? Math.floor(maxHargaRaw)
    : undefined;

  const search =
    typeof request.query.search === "string" && request.query.search.trim() !== ""
      ? request.query.search.trim()
      : undefined;

  const data = await prisma.menu.findMany({
    where: {
      ...(kategori !== undefined && { kategori }),
      ...(tersedia !== undefined && { tersedia }),
      ...(maxHarga !== undefined && { harga: { lte: maxHarga } }),
      ...(search !== undefined && { nama: { contains: search } }),
    },
    orderBy: { nama: "asc" },
  });

  return sendSuccess(response, 200, "Daftar menu berhasil diambil", {
    total: data.length,
    data,
  });
});

// GET /menu/:id — detail satu menu
app.get("/menu/:id", async (request: Request, response: Response) => {
  const id = parseId(request.params.id);
  if (id === null) {
    return sendError(response, 400, "Parameter id harus berupa bilangan bulat positif");
  }

  const item = await prisma.menu.findUnique({ where: { id } });
  if (!item) {
    return sendError(response, 404, "Menu tidak ditemukan");
  }

  return sendSuccess(response, 200, "Detail menu berhasil diambil", item);
});

// POST /menu — tambah menu baru dengan validasi
app.post("/menu", async (request: Request, response: Response) => {
  const { nama, kategori, harga, stok, tersedia } = (request.body ?? {}) as {
    nama?: unknown;
    kategori?: unknown;
    harga?: unknown;
    stok?: unknown;
    tersedia?: unknown;
  };

  const errors: string[] = [];
  if (typeof nama !== "string" || nama.trim().length < 2) {
    errors.push("Field nama wajib diisi (minimal 2 karakter)");
  }
  if (typeof kategori !== "string" || kategori.trim() === "") {
    errors.push("Field kategori wajib diisi (contoh: makanan, minuman, snack)");
  }
  if (typeof harga !== "number" || !Number.isInteger(harga) || harga <= 0) {
    errors.push("Field harga wajib berupa bilangan bulat lebih dari 0");
  }
  if (stok !== undefined && (typeof stok !== "number" || !Number.isInteger(stok) || stok < 0)) {
    errors.push("Field stok harus berupa bilangan bulat minimal 0");
  }
  if (tersedia !== undefined && typeof tersedia !== "boolean") {
    errors.push("Field tersedia harus bertipe boolean (true/false)");
  }

  if (errors.length > 0) {
    return sendError(response, 400, "Data menu tidak valid", errors);
  }

  const baru = await prisma.menu.create({
    data: {
      nama: (nama as string).trim(),
      kategori: (kategori as string).trim().toLowerCase(),
      harga: harga as number,
      ...(stok !== undefined && { stok: stok as number }),
      ...(tersedia !== undefined && { tersedia: tersedia as boolean }),
    },
  });

  return sendSuccess(response, 201, "Menu berhasil ditambahkan", baru);
});

// PATCH /menu/:id — ubah sebagian field menu
app.patch("/menu/:id", async (request: Request, response: Response) => {
  const id = parseId(request.params.id);
  if (id === null) {
    return sendError(response, 400, "Parameter id harus berupa bilangan bulat positif");
  }

  const existing = await prisma.menu.findUnique({ where: { id } });
  if (!existing) {
    return sendError(response, 404, "Menu tidak ditemukan");
  }

  const { nama, kategori, harga, stok, tersedia } = (request.body ?? {}) as {
    nama?: unknown;
    kategori?: unknown;
    harga?: unknown;
    stok?: unknown;
    tersedia?: unknown;
  };

  if (
    nama === undefined &&
    kategori === undefined &&
    harga === undefined &&
    stok === undefined &&
    tersedia === undefined
  ) {
    return sendError(response, 400, "Minimal satu field harus dikirim untuk pembaruan");
  }

  const errors: string[] = [];
  if (nama !== undefined && (typeof nama !== "string" || nama.trim().length < 2)) {
    errors.push("Field nama minimal 2 karakter");
  }
  if (kategori !== undefined && (typeof kategori !== "string" || kategori.trim() === "")) {
    errors.push("Field kategori tidak boleh kosong");
  }
  if (harga !== undefined && (typeof harga !== "number" || !Number.isInteger(harga) || harga <= 0)) {
    errors.push("Field harga wajib berupa bilangan bulat lebih dari 0");
  }
  if (stok !== undefined && (typeof stok !== "number" || !Number.isInteger(stok) || stok < 0)) {
    errors.push("Field stok harus berupa bilangan bulat minimal 0");
  }
  if (tersedia !== undefined && typeof tersedia !== "boolean") {
    errors.push("Field tersedia harus bertipe boolean (true/false)");
  }

  if (errors.length > 0) {
    return sendError(response, 400, "Data perubahan menu tidak valid", errors);
  }

  const diperbarui = await prisma.menu.update({
    where: { id },
    data: {
      ...(nama !== undefined && { nama: (nama as string).trim() }),
      ...(kategori !== undefined && { kategori: (kategori as string).trim().toLowerCase() }),
      ...(harga !== undefined && { harga: harga as number }),
      ...(stok !== undefined && { stok: stok as number }),
      ...(tersedia !== undefined && { tersedia: tersedia as boolean }),
    },
  });

  return sendSuccess(response, 200, "Menu berhasil diperbarui", diperbarui);
});

// DELETE /menu/:id — hapus menu
app.delete("/menu/:id", async (request: Request, response: Response) => {
  const id = parseId(request.params.id);
  if (id === null) {
    return sendError(response, 400, "Parameter id harus berupa bilangan bulat positif");
  }

  const existing = await prisma.menu.findUnique({ where: { id } });
  if (!existing) {
    return sendError(response, 404, "Menu tidak ditemukan");
  }

  await prisma.menu.delete({ where: { id } });
  return response.status(204).send();
});

// Middleware 404 untuk endpoint tidak dikenal
app.use((_request: Request, response: Response) => {
  return sendError(response, 404, "Endpoint tidak ditemukan");
});

// Global error handler (wajib 4 parameter)
app.use((error: Error, _request: Request, response: Response, _next: () => void) => {
  console.error("Kesalahan aplikasi:", error.message);
  return sendError(response, 500, "Terjadi kesalahan pada server");
});

export { app, prisma };
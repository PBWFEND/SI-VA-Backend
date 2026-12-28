/**
 * Pertemuan 7 — CRUD REST API: Controller Layer (E-Warung Kampus)
 * Nama  : Eka Barreeq Ibrahim
 * NIM   : 240160221010
 * Kelas : SI-VA
 *
 * Tujuan: menangani validasi input (tipe, rentang, gerbang typeof),
 *         pemilihan kode status HTTP, dan pembentukan JSON response
 *         tanpa menyentuh Prisma Client secara langsung.
 */

import type { Request, Response } from "express";
import * as menuService from "../service/menu.service.ts";

const ALLOWED_KATEGORI = ["makanan", "minuman", "snack"];

const sendSuccess = (response: Response, statusCode: number, message: string, data: unknown) => {
  return response.status(statusCode).json({ success: true, message, data });
};

const sendError = (response: Response, statusCode: number, message: string, details?: unknown) => {
  return response.status(statusCode).json({ success: false, message, ...(details ? { details } : {}) });
};

/** Gerbang typeof untuk parameter :id agar konversi ke Number aman. */
const bacaIdDariUrl = (idRaw: string | string[] | undefined): number | null => {
  if (typeof idRaw !== "string" || !/^\d+$/.test(idRaw)) return null;
  const id = Number(idRaw);
  if (!Number.isSafeInteger(id) || id < 1) return null;
  return id;
};

/** Validasi body POST /menu — kumpulkan seluruh pesan error sekaligus. */
const validasiCreate = (body: Record<string, unknown>): string[] => {
  const errors: string[] = [];
  const { nama, kategori, harga, stok, tersedia } = body;

  if (typeof nama !== "string" || nama.trim().length < 2) {
    errors.push("Field nama wajib diisi (minimal 2 karakter)");
  }
  if (typeof kategori !== "string" || !ALLOWED_KATEGORI.includes(kategori.trim().toLowerCase())) {
    errors.push(`Field kategori wajib salah satu dari: ${ALLOWED_KATEGORI.join(", ")}`);
  }
  if (typeof harga !== "number" || !Number.isInteger(harga)) {
    errors.push("Field harga wajib berupa bilangan bulat");
  } else if (harga < 1000 || harga > 500000) {
    errors.push("Field harga harus berada di rentang Rp1.000–Rp500.000");
  }
  if (stok !== undefined && (typeof stok !== "number" || !Number.isInteger(stok) || stok < 0)) {
    errors.push("Field stok harus berupa bilangan bulat minimal 0");
  }
  if (tersedia !== undefined && typeof tersedia !== "boolean") {
    errors.push("Field tersedia harus bertipe boolean (true/false)");
  }

  return errors;
};

/** Validasi body PATCH /menu/:id (semua field opsional). */
const validasiPatch = (body: Record<string, unknown>): string[] => {
  const errors: string[] = [];
  const { nama, kategori, harga, stok, tersedia } = body;

  if (nama !== undefined && (typeof nama !== "string" || nama.trim().length < 2)) {
    errors.push("Field nama, bila dikirim, minimal 2 karakter");
  }
  if (kategori !== undefined && (typeof kategori !== "string" || !ALLOWED_KATEGORI.includes(kategori.trim().toLowerCase()))) {
    errors.push(`Field kategori, bila dikirim, wajib salah satu dari: ${ALLOWED_KATEGORI.join(", ")}`);
  }
  if (harga !== undefined && (typeof harga !== "number" || !Number.isInteger(harga) || harga < 1000 || harga > 500000)) {
    errors.push("Field harga, bila dikirim, wajib bilangan bulat Rp1.000–Rp500.000");
  }
  if (stok !== undefined && (typeof stok !== "number" || !Number.isInteger(stok) || stok < 0)) {
    errors.push("Field stok, bila dikirim, wajib bilangan bulat minimal 0");
  }
  if (tersedia !== undefined && typeof tersedia !== "boolean") {
    errors.push("Field tersedia, bila dikirim, wajib bertipe boolean");
  }

  return errors;
};

/** Ekstraksi nilai tervalidasi memakai gerbang typeof (pola §7.4). */
const susunDataPatch = (body: Record<string, unknown>): menuService.PerbaruiMenu => {
  const { nama, kategori, harga, stok, tersedia } = body;
  const data: menuService.PerbaruiMenu = {};

  if (typeof nama === "string") data.nama = nama.trim();
  if (typeof kategori === "string") data.kategori = kategori.trim().toLowerCase();
  if (typeof harga === "number") data.harga = harga;
  if (typeof stok === "number") data.stok = stok;
  if (typeof tersedia === "boolean") data.tersedia = tersedia;

  return data;
};

/** GET /menu — daftar menu dengan filter query opsional. */
export const handlerDaftarMenu = async (request: Request, response: Response) => {
  const kategoriRaw = request.query.kategori;
  const kategori = typeof kategoriRaw === "string" && kategoriRaw.trim() !== ""
    ? kategoriRaw.trim().toLowerCase()
    : undefined;

  const tersediaRaw = request.query.tersedia;
  let tersedia: boolean | undefined;
  if (tersediaRaw === "true") tersedia = true;
  if (tersediaRaw === "false") tersedia = false;

  const maxHargaRaw = request.query.maxHarga;
  const maxHargaNum = typeof maxHargaRaw === "string" ? Number(maxHargaRaw) : undefined;
  const maxHarga = maxHargaNum !== undefined && Number.isFinite(maxHargaNum) && maxHargaNum >= 0
    ? Math.floor(maxHargaNum)
    : undefined;

  const searchRaw = request.query.search;
  const search = typeof searchRaw === "string" && searchRaw.trim() !== ""
    ? searchRaw.trim()
    : undefined;

  const data = await menuService.ambilDaftarMenu({
    ...(kategori !== undefined && { kategori }),
    ...(tersedia !== undefined && { tersedia }),
    ...(maxHarga !== undefined && { maxHarga }),
    ...(search !== undefined && { search }),
  });

  return sendSuccess(response, 200, "Daftar menu berhasil diambil", {
    total: data.length,
    data,
  });
};

/** GET /menu/:id — detail satu menu; 404 bila tidak ditemukan. */
export const handlerDetailMenu = async (request: Request, response: Response) => {
  const id = bacaIdDariUrl(request.params.id);
  if (id === null) {
    return sendError(response, 400, "Parameter id harus berupa bilangan bulat positif");
  }

  const item = await menuService.ambilMenu(id);
  if (!item) {
    return sendError(response, 404, "Menu tidak ditemukan");
  }

  return sendSuccess(response, 200, "Detail menu berhasil diambil", item);
};

/** POST /menu — buat menu baru; 201 Created bila berhasil. */
export const handlerCreateMenu = async (request: Request, response: Response) => {
  const body = (request.body ?? {}) as Record<string, unknown>;
  const errors = validasiCreate(body);
  if (errors.length > 0) {
    return sendError(response, 400, "Data menu tidak valid", errors);
  }

  const dataMenu = susunDataPatch(body);
  if (!dataMenu.nama || !dataMenu.kategori || dataMenu.harga === undefined) {
    return sendError(response, 400, "Data menu tidak lengkap", [
      "Field nama, kategori, dan harga wajib terisi",
    ]);
  }

  const baru = await menuService.buatMenu({
    nama: dataMenu.nama,
    kategori: dataMenu.kategori,
    harga: dataMenu.harga,
    ...(dataMenu.stok !== undefined && { stok: dataMenu.stok }),
    ...(dataMenu.tersedia !== undefined && { tersedia: dataMenu.tersedia }),
  });

  return sendSuccess(response, 201, "Menu berhasil ditambahkan", baru);
};

/** PATCH /menu/:id — ubah sebagian field; 404 bila tidak ditemukan. */
export const handlerPatchMenu = async (request: Request, response: Response) => {
  const id = bacaIdDariUrl(request.params.id);
  if (id === null) {
    return sendError(response, 400, "Parameter id harus berupa bilangan bulat positif");
  }

  const ada = await menuService.ambilMenu(id);
  if (!ada) {
    return sendError(response, 404, "Menu tidak ditemukan");
  }

  const body = (request.body ?? {}) as Record<string, unknown>;
  const errors = validasiPatch(body);
  if (errors.length > 0) {
    return sendError(response, 400, "Data perubahan menu tidak valid", errors);
  }

  const dataPerubahan = susunDataPatch(body);
  if (Object.keys(dataPerubahan).length === 0) {
    return sendError(response, 400, "Minimal satu field valid harus dikirim untuk pembaruan");
  }

  const diperbarui = await menuService.perbaruiMenu(id, dataPerubahan);
  return sendSuccess(response, 200, "Menu berhasil diperbarui", diperbarui);
};

/** DELETE /menu/:id — hapus menu; 204 No Content bila berhasil. */
export const handlerDeleteMenu = async (request: Request, response: Response) => {
  const id = bacaIdDariUrl(request.params.id);
  if (id === null) {
    return sendError(response, 400, "Parameter id harus berupa bilangan bulat positif");
  }

  const ada = await menuService.ambilMenu(id);
  if (!ada) {
    return sendError(response, 404, "Menu tidak ditemukan");
  }

  await menuService.hapusMenu(id);
  return response.status(204).send();
};
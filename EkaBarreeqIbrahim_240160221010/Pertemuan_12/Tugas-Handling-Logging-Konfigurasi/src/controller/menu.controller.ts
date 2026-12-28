import type { RequestHandler } from "express";
import { forbiddenError, validationError } from "../errors/app-error.ts";
import { logger } from "../logger/logger.ts";
import { ambilMenu, daftarMenu, hapusMenu, perbaruiMenu, tambahMenu, type DataMenuBaru } from "../service/menu.service.ts";

const bacaId = (mentah: unknown): number => {
  if (typeof mentah !== "string") throw validationError([{ field: "id", message: "ID menu harus bilangan bulat positif" }]);
  const angka = Number(mentah);
  if (!Number.isInteger(angka) || angka <= 0) throw validationError([{ field: "id", message: "ID menu harus bilangan bulat positif" }]);
  return angka;
};

const bacaMinStok = (mentah: unknown): number | undefined => {
  if (mentah === undefined) return undefined;
  if (typeof mentah !== "string" || mentah.trim() === "") throw validationError([{ field: "minStok", message: "minStok harus bilangan bulat non-negatif" }]);
  const angka = Number(mentah);
  if (!Number.isInteger(angka) || angka < 0 || angka > 2_147_483_647) throw validationError([{ field: "minStok", message: "minStok harus bilangan bulat non-negatif" }]);
  return angka;
};

const validasiCreate = (body: unknown): DataMenuBaru => {
  const input = typeof body === "object" && body !== null ? (body as Record<string, unknown>) : {};
  const errors: Array<{ field: string; message: string }> = [];
  const nama = typeof input.nama === "string" ? input.nama.trim() : "";
  const kategori = typeof input.kategori === "string" ? input.kategori.trim() : "";
  const harga = typeof input.harga === "number" ? input.harga : Number.NaN;
  const stok = typeof input.stok === "number" ? input.stok : 0;

  if (nama.length < 2) errors.push({ field: "nama", message: "Nama menu minimal 2 karakter" });
  if (kategori.length < 2) errors.push({ field: "kategori", message: "Kategori minimal 2 karakter" });
  if (!Number.isInteger(harga) || harga <= 0) errors.push({ field: "harga", message: "Harga harus bilangan bulat positif" });
  if (!Number.isInteger(stok) || stok < 0) errors.push({ field: "stok", message: "Stok harus bilangan bulat non-negatif" });
  if (errors.length > 0) throw validationError(errors);
  return { nama, kategori, harga, stok };
};

const validasiPatch = (body: unknown): Partial<DataMenuBaru> => {
  const input = typeof body === "object" && body !== null ? (body as Record<string, unknown>) : {};
  const data: Partial<DataMenuBaru> = {};
  const errors: Array<{ field: string; message: string }> = [];

  if (input.nama !== undefined) {
    if (typeof input.nama !== "string" || input.nama.trim().length < 2) errors.push({ field: "nama", message: "Nama menu minimal 2 karakter" });
    else data.nama = input.nama.trim();
  }
  if (input.kategori !== undefined) {
    if (typeof input.kategori !== "string" || input.kategori.trim().length < 2) errors.push({ field: "kategori", message: "Kategori minimal 2 karakter" });
    else data.kategori = input.kategori.trim();
  }
  if (input.harga !== undefined) {
    if (typeof input.harga !== "number" || !Number.isInteger(input.harga) || input.harga <= 0) errors.push({ field: "harga", message: "Harga harus bilangan bulat positif" });
    else data.harga = input.harga;
  }
  if (input.stok !== undefined) {
    if (typeof input.stok !== "number" || !Number.isInteger(input.stok) || input.stok < 0) errors.push({ field: "stok", message: "Stok harus bilangan bulat non-negatif" });
    else data.stok = input.stok;
  }

  if (errors.length > 0) throw validationError(errors);
  if (Object.keys(data).length === 0) throw validationError([{ field: "body", message: "Minimal satu field harus diubah" }]);
  return data;
};

export const handlerDaftarMenu: RequestHandler = async (request, response) => {
  const minStok = bacaMinStok(request.query.minStok);
  logger.debug("mengambil daftar menu", { minStok });
  const data = await daftarMenu(minStok);
  response.status(200).json({ success: true, message: "Daftar menu", data });
};

export const handlerDetailMenu: RequestHandler = async (request, response) => {
  const menu = await ambilMenu(bacaId(request.params.id));
  response.status(200).json({ success: true, message: "Detail menu", data: menu });
};

export const handlerTambahMenu: RequestHandler = async (request, response) => {
  const dataBaru = validasiCreate(request.body);
  const hasil = await tambahMenu(dataBaru);
  response.status(201).json({ success: true, message: "Menu berhasil ditambahkan", data: hasil });
};

export const handlerUbahMenu: RequestHandler = async (request, response) => {
  const id = bacaId(request.params.id);
  const dataPatch = validasiPatch(request.body);
  const hasil = await perbaruiMenu(id, dataPatch);
  response.status(200).json({ success: true, message: "Menu berhasil diperbarui", data: hasil });
};

export const handlerHapusMenu: RequestHandler = async (request, response) => {
  const id = bacaId(request.params.id);
  if (request.header("x-role") === "mahasiswa") {
    throw forbiddenError("Role mahasiswa tidak diizinkan menghapus menu");
  }
  await hapusMenu(id);
  response.status(200).json({ success: true, message: "Menu berhasil dihapus" });
};

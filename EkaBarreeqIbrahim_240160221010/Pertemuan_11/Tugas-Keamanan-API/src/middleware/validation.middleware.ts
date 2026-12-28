import type { Request, RequestHandler } from "express";

export type RequestDivalidasi = Request & {
  queryTervalidasi?: { search?: string; maxHarga?: number; kategori?: string };
};

const ALLOWED_KATEGORI = ["makanan", "minuman", "snack"];

export const validasiQueryMenu: RequestHandler = (request, response, next) => {
  const searchMentah = request.query.search;
  const maxHargaMentah = request.query.maxHarga;
  const kategoriMentah = request.query.kategori;

  const errors: string[] = [];
  const hasil: { search?: string; maxHarga?: number; kategori?: string } = {};

  if (searchMentah !== undefined) {
    if (typeof searchMentah !== "string") errors.push("search harus berupa teks tunggal");
    else if (searchMentah.length > 100) errors.push("search maksimal 100 karakter");
    else if (/[\u0000-\u001f\u007f]/.test(searchMentah)) errors.push("search tidak boleh memuat karakter kontrol");
    else hasil.search = searchMentah.trim();
  }

  if (kategoriMentah !== undefined) {
    if (typeof kategoriMentah !== "string" || !ALLOWED_KATEGORI.includes(kategoriMentah.trim().toLowerCase())) {
      errors.push(`kategori harus salah satu dari: ${ALLOWED_KATEGORI.join(", ")}`);
    } else hasil.kategori = kategoriMentah.trim().toLowerCase();
  }

  if (maxHargaMentah !== undefined) {
    if (typeof maxHargaMentah !== "string" || maxHargaMentah === "" || !/^\d+$/.test(maxHargaMentah)) {
      errors.push("maxHarga harus berupa bilangan bulat non-negatif");
    } else {
      const nilai = Number(maxHargaMentah);
      if (!Number.isSafeInteger(nilai) || nilai > 2_147_483_647) {
        errors.push("maxHarga berada di luar rentang integer yang didukung database");
      } else hasil.maxHarga = nilai;
    }
  }

  if (errors.length > 0) {
    response.status(400).json({ success: false, message: "Validasi query gagal", errors });
    return;
  }

  (request as RequestDivalidasi).queryTervalidasi = hasil;
  next();
};

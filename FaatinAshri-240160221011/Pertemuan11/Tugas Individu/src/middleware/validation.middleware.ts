
/**
 * Pertemuan 11 — Middleware validasi buku.
 * Tujuan: memvalidasi query GET dan body POST sebelum masuk ke controller.
 */

import type { Request, RequestHandler } from "express";

type FilterBuku = {
  judul?: string;
  minStok?: number;
};

type DataBuku = {
  judul: string;
  penulis: string;
  stok: number;
};

export type RequestDivalidasi = Request & {
  queryTervalidasi?: FilterBuku;
  bodyTervalidasi?: DataBuku;
};

/** Validasi query untuk daftar buku. */
export const validasiQueryBuku: RequestHandler = (request, response, next) => {
  const judulMentah = request.query.judul;
  const stokMentah = request.query.minStok;
  const errors: string[] = [];
  const hasil: FilterBuku = {};

  if (judulMentah !== undefined) {
    if (typeof judulMentah !== "string") {
      errors.push("judul harus berupa teks tunggal");
    } else if (judulMentah.length > 100) {
      errors.push("judul maksimal 100 karakter");
    } else if (/[\u0000-\u001f\u007f]/.test(judulMentah)) {
      errors.push("judul tidak boleh memuat karakter kontrol");
    } else {
      hasil.judul = judulMentah;
    }
  }

  if (stokMentah !== undefined) {
    const nilaiStok =
      typeof stokMentah === "string" ? Number(stokMentah) : undefined;

    if (
      typeof stokMentah !== "string" ||
      stokMentah === "" ||
      !/^\d+$/.test(stokMentah)
    ) {
      errors.push("minStok harus berupa bilangan bulat non-negatif");
    } else if (
      nilaiStok === undefined ||
      !Number.isSafeInteger(nilaiStok) ||
      nilaiStok > 2_147_483_647
    ) {
      errors.push("minStok berada di luar rentang database");
    } else {
      hasil.minStok = nilaiStok;
    }
  }

  if (errors.length > 0) {
    response.status(400).json({
      success: false,
      message: "Validasi query gagal",
      errors,
    });
    return;
  }

  (request as RequestDivalidasi).queryTervalidasi = hasil;
  next();
};

/** Validasi body untuk membuat buku baru. */
export const validasiBodyBuku: RequestHandler = (request, response, next) => {
  const body: unknown = request.body;
  const errors: string[] = [];

  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body)
  ) {
    response.status(400).json({
      success: false,
      message: "Body harus berupa objek JSON",
    });
    return;
  }

  const record = body as Record<string, unknown>;
  const judul =
    typeof record.judul === "string" ? record.judul.trim() : "";
  const penulis =
    typeof record.penulis === "string" ? record.penulis.trim() : "";
  const stokMentah = record.stok;

  if (judul.length < 3) {
    errors.push("judul minimal 3 karakter");
  } else if (judul.length > 100) {
    errors.push("judul maksimal 100 karakter");
  }

  if (!penulis) {
    errors.push("penulis wajib diisi");
  } else if (penulis.length > 80) {
    errors.push("penulis maksimal 80 karakter");
  }

  let stok = 0;

  if (stokMentah !== undefined) {
    if (
      typeof stokMentah !== "number" ||
      !Number.isSafeInteger(stokMentah) ||
      stokMentah < 0 ||
      stokMentah > 2_147_483_647
    ) {
      errors.push("stok harus berupa bilangan bulat non-negatif");
    } else {
      stok = stokMentah;
    }
  }

  if (errors.length > 0) {
    response.status(400).json({
      success: false,
      message: "Validasi body gagal",
      errors,
    });
    return;
  }

  (request as RequestDivalidasi).bodyTervalidasi = {
    judul,
    penulis,
    stok,
  };

  next();
};

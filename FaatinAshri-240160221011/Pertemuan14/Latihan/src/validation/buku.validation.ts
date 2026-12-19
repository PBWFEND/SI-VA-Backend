
/**
 * Pertemuan 14 — Validasi masukan resource buku.
 */

import { validationError } from "../errors/app-error.ts";

export type DataBuku = {
  judul: string;
  penulis: string;
  penerbit?: string;
  stok: number;
};

export type FilterBuku = {
  judul?: string;
  minStok?: number;
};

export const validasiDataBuku = (body: unknown): DataBuku => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError(["Body harus berupa object JSON"]);
  }

  const record = body as Record<string, unknown>;
  const judul = typeof record.judul === "string" ? record.judul.trim() : "";
  const penulis = typeof record.penulis === "string" ? record.penulis.trim() : "";
  const penerbit = typeof record.penerbit === "string"
    ? record.penerbit.trim()
    : undefined;

  const stokMentah = record.stok;
  const stok = typeof stokMentah === "number" && Number.isSafeInteger(stokMentah) && stokMentah >= 0
    ? stokMentah
    : undefined;

  const errors: string[] = [];

  if (judul === "") {
    errors.push("judul wajib diisi");
  } else if (judul.length > 100) {
    errors.push("judul maksimal 100 karakter");
  }

  if (penulis === "") {
    errors.push("penulis wajib diisi");
  } else if (penulis.length > 80) {
    errors.push("penulis maksimal 80 karakter");
  }

  if (record.penerbit !== undefined) {
    if (typeof record.penerbit !== "string" || penerbit === "") {
      errors.push("penerbit harus berupa teks yang tidak kosong");
    } else if ((penerbit?.length ?? 0) > 100) {
      errors.push("penerbit maksimal 100 karakter");
    }
  }

  if (stokMentah !== undefined && stok === undefined) {
    errors.push("stok harus berupa bilangan bulat non-negatif");
  }

  if (errors.length > 0) throw validationError(errors);

  return {
    judul,
    penulis,
    stok: stok ?? 0,
    ...(penerbit !== undefined ? { penerbit } : {}),
  };
};

export const validasiFilter = (query: Record<string, unknown>): FilterBuku => {
  const errors: string[] = [];
  const filter: FilterBuku = {};
  const judulMentah = query.judul;

  if (judulMentah !== undefined) {
    if (typeof judulMentah !== "string") {
      errors.push("judul harus berupa teks tunggal");
    } else if (judulMentah.length > 100) {
      errors.push("judul maksimal 100 karakter");
    } else {
      filter.judul = judulMentah;
    }
  }

  const stokMentah = query.minStok;
  if (stokMentah !== undefined) {
    if (typeof stokMentah !== "string" || !/^\d+$/.test(stokMentah)) {
      errors.push("minStok harus berupa bilangan bulat non-negatif");
    } else {
      filter.minStok = Number(stokMentah);
    }
  }

  if (errors.length > 0) throw validationError(errors);
  return filter;
};

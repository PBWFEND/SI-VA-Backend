/**
 * Latihan Individu Pertemuan 14 — Validasi masukan resource buku.
 * Penyesuaian Latihan 1: menambahkan field opsional `penerbit` pada DataBuku & validasi.
 */

import { validationError } from "../errors/app-error.ts";

/** Data buku setelah melalui trim dan pemeriksaan tipe. */
export type DataBuku = {
  judul: string;
  penulis: string;
  stok: number;
  penerbit?: string;
};

/** Filter daftar buku; kedua field bersifat opsional. */
export type FilterBuku = {
  judul?: string;
  minStok?: number;
};

/**
 * Memeriksa body pembuatan buku.
 * Catatan Latihan 4: batas judul di validasi backend masih 100 karakter
 * (sementara dokumen OpenAPI sengaja diubah ke maxLength: 50 untuk demonstrasi).
 */
export const validasiDataBuku = (body: unknown): DataBuku => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError(["Body harus berupa object JSON"]);
  }

  const record = body as Record<string, unknown>;
  const judul = typeof record.judul === "string" ? record.judul.trim() : "";
  const penulis = typeof record.penulis === "string" ? record.penulis.trim() : "";
  const stokMentah = record.stok;
  const stok = typeof stokMentah === "number" && Number.isSafeInteger(stokMentah) && stokMentah >= 0
    ? stokMentah
    : undefined;
  const penerbitMentah = record.penerbit;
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

  if (stokMentah !== undefined && stok === undefined) {
    errors.push("stok harus berupa bilangan bulat non-negatif");
  }

  let penerbit: string | undefined;
  if (penerbitMentah !== undefined) {
    if (typeof penerbitMentah !== "string" || penerbitMentah.trim() === "") {
      errors.push("penerbit harus berupa teks yang tidak kosong jika dikirim");
    } else if (penerbitMentah.trim().length > 80) {
      errors.push("penerbit maksimal 80 karakter");
    } else {
      penerbit = penerbitMentah.trim();
    }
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

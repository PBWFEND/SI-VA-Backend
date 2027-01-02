/**
 * Validasi input resource buku.
 */

import { validationError } from "../errors/app-error.ts";

export type DataBuku = {
  judul: string;
  penulis: string;
  penerbit: string;
  tahunTerbit: number | null;
  stok: number;
};

export type DataBukuUpdate = Partial<DataBuku>;

export type FilterBuku = {
  judul?: string;
};

export const validasiDataBuku = (body: unknown): DataBuku => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError(["Body harus berupa object JSON"]);
  }
  const r = body as Record<string, unknown>;
  const judul = typeof r.judul === "string" ? r.judul.trim() : "";
  const penulis = typeof r.penulis === "string" ? r.penulis.trim() : "";
  const penerbit = typeof r.penerbit === "string" ? r.penerbit.trim() : "";
  const tahunMentah = r.tahunTerbit;
  const stokMentah = r.stok;

  const errors: string[] = [];
  if (judul === "") errors.push("judul wajib diisi");
  else if (judul.length > 150) errors.push("judul maksimal 150 karakter");

  if (penulis === "") errors.push("penulis wajib diisi");
  else if (penulis.length > 100) errors.push("penulis maksimal 100 karakter");

  if (penerbit.length > 100) errors.push("penerbit maksimal 100 karakter");

  let tahunTerbit: number | null = null;
  if (tahunMentah === undefined || tahunMentah === null || tahunMentah === "") {
    tahunTerbit = null;
  } else if (typeof tahunMentah === "number" && Number.isInteger(tahunMentah) && tahunMentah >= 1900 && tahunMentah <= 2100) {
    tahunTerbit = tahunMentah;
  } else {
    errors.push("tahunTerbit harus bilangan bulat antara 1900 sampai 2100");
  }

  let stok = 0;
  if (stokMentah === undefined) {
    stok = 0;
  } else if (typeof stokMentah === "number" && Number.isInteger(stokMentah) && stokMentah >= 0) {
    stok = stokMentah;
  } else {
    errors.push("stok harus berupa bilangan bulat non-negatif");
  }

  if (errors.length > 0) throw validationError(errors);
  return { judul, penulis, penerbit, tahunTerbit, stok };
};

export const validasiDataBukuUpdate = (body: unknown): DataBukuUpdate => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError(["Body harus berupa object JSON"]);
  }
  const r = body as Record<string, unknown>;
  const hasil: DataBukuUpdate = {};
  const errors: string[] = [];

  if ("judul" in r) {
    if (typeof r.judul !== "string" || r.judul.trim() === "") errors.push("judul tidak boleh kosong");
    else if (r.judul.trim().length > 150) errors.push("judul maksimal 150 karakter");
    else hasil.judul = r.judul.trim();
  }
  if ("penulis" in r) {
    if (typeof r.penulis !== "string" || r.penulis.trim() === "") errors.push("penulis tidak boleh kosong");
    else if (r.penulis.trim().length > 100) errors.push("penulis maksimal 100 karakter");
    else hasil.penulis = r.penulis.trim();
  }
  if ("penerbit" in r) {
    if (typeof r.penerbit !== "string") errors.push("penerbit harus berupa teks");
    else if (r.penerbit.trim().length > 100) errors.push("penerbit maksimal 100 karakter");
    else hasil.penerbit = r.penerbit.trim();
  }
  if ("tahunTerbit" in r) {
    const t = r.tahunTerbit;
    if (t === null || t === "") hasil.tahunTerbit = null;
    else if (typeof t === "number" && Number.isInteger(t) && t >= 1900 && t <= 2100) hasil.tahunTerbit = t;
    else errors.push("tahunTerbit harus bilangan bulat antara 1900 sampai 2100");
  }
  if ("stok" in r) {
    const s = r.stok;
    if (typeof s === "number" && Number.isInteger(s) && s >= 0) hasil.stok = s;
    else errors.push("stok harus berupa bilangan bulat non-negatif");
  }

  if (Object.keys(hasil).length === 0 && errors.length === 0) {
    errors.push("minimal satu field harus diisi untuk update");
  }
  if (errors.length > 0) throw validationError(errors);
  return hasil;
};

export const validasiFilterBuku = (query: Record<string, unknown>): FilterBuku => {
  const filter: FilterBuku = {};
  const judul = query.judul;
  if (judul !== undefined) {
    if (typeof judul !== "string") throw validationError(["judul harus berupa teks"]);
    filter.judul = judul.trim();
  }
  return filter;
};

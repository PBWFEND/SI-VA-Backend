import { validationError } from "../errors/app-error.ts";

/** Data buku yang sudah lolos validasi. */
export type DataBuku = {
  judul: string;
  penulis: string;
  tahun: number;
  stok: number;
  penerbit?: string;
};

/** Filter untuk pencarian daftar buku. */
export type FilterBuku = {
  judul?: string;
  minStok?: number;
};

/** Memvalidasi data buku sebelum disimpan. */
export const validasiDataBuku = (body: unknown): DataBuku => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError(["Body harus berupa object JSON"]);
  }

  const record = body as Record<string, unknown>;

  const judul = typeof record.judul === "string"
    ? record.judul.trim()
    : "";

  const penulis = typeof record.penulis === "string"
    ? record.penulis.trim()
    : "";

  const tahunMentah = record.tahun;
  const tahun = typeof tahunMentah === "number"
    && Number.isSafeInteger(tahunMentah)
    && tahunMentah >= 0
    ? tahunMentah
    : undefined;

  const stokMentah = record.stok;
  const stok = typeof stokMentah === "number"
    && Number.isSafeInteger(stokMentah)
    && stokMentah >= 0
    ? stokMentah
    : undefined;

  let penerbit: string | undefined;

  if (record.penerbit !== undefined) {
    if (typeof record.penerbit !== "string") {
      throw validationError(["penerbit harus berupa teks"]);
    }

    penerbit = record.penerbit.trim();

    if (penerbit.length > 100) {
      throw validationError(["penerbit maksimal 100 karakter"]);
    }
  }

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

  if (tahun === undefined) {
    errors.push("tahun harus berupa bilangan bulat non-negatif");
  }

  if (stok === undefined) {
    errors.push("stok harus berupa bilangan bulat non-negatif");
  }

  if (errors.length > 0) {
    throw validationError(errors);
  }

  return {
    judul,
    penulis,
    tahun: tahun!,
    stok: stok!,
    ...(penerbit !== undefined ? { penerbit } : {}),
  };
};

/** Memvalidasi filter daftar buku. */
export const validasiFilter = (
  query: Record<string, unknown>,
): FilterBuku => {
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
    if (
      typeof stokMentah !== "string"
      || !/^\d+$/.test(stokMentah)
      || !Number.isSafeInteger(Number(stokMentah))
    ) {
      errors.push("minStok harus berupa bilangan bulat non-negatif");
    } else {
      filter.minStok = Number(stokMentah);
    }
  }

  if (errors.length > 0) {
    throw validationError(errors);
  }

  return filter;
};

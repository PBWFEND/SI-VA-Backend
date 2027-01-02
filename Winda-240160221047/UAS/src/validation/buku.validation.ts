import { validationError } from "../errors/app-error.ts";
import type {
  DataBuku,
  FilterBuku,
} from "../service/buku.service.ts";

export const validasiBuku = (data: unknown): DataBuku => {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    throw validationError("Data buku harus berupa object");
  }

  const input = data as Record<string, unknown>;

  if (
    typeof input.judul !== "string" ||
    input.judul.trim().length === 0
  ) {
    throw validationError("Judul buku wajib diisi");
  }

  if (input.judul.trim().length > 100) {
    throw validationError("Judul buku maksimal 100 karakter");
  }

  if (
    typeof input.penulis !== "string" ||
    input.penulis.trim().length === 0
  ) {
    throw validationError("Penulis buku wajib diisi");
  }

  if (
    typeof input.tahun !== "number" ||
    !Number.isInteger(input.tahun) ||
    input.tahun < 1
  ) {
    throw validationError("Tahun harus berupa angka positif");
  }

  if (
    typeof input.stok !== "number" ||
    !Number.isInteger(input.stok) ||
    input.stok < 0
  ) {
    throw validationError("Stok harus berupa angka nol atau lebih");
  }

  return {
    judul: input.judul.trim(),
    penulis: input.penulis.trim(),
    tahun: input.tahun,
    stok: input.stok,
  };
};

export const validasiPerubahanBuku = (
  data: unknown,
): Partial<DataBuku> => {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    throw validationError("Data buku harus berupa object");
  }

  const input = data as Record<string, unknown>;
  const hasil: Partial<DataBuku> = {};

  const kolomDiizinkan = ["judul", "penulis", "tahun", "stok"];
  const kolomDikirim = Object.keys(input);

  if (kolomDikirim.length === 0) {
    throw validationError("Minimal satu data buku harus diubah");
  }

  const kolomTidakDikenal = kolomDikirim.filter(
    (kolom) => !kolomDiizinkan.includes(kolom),
  );

  if (kolomTidakDikenal.length > 0) {
    throw validationError("Terdapat kolom buku yang tidak dikenal");
  }

  if (input.judul !== undefined) {
    if (
      typeof input.judul !== "string" ||
      input.judul.trim().length === 0 ||
      input.judul.trim().length > 100
    ) {
      throw validationError("Judul buku harus berupa teks 1 sampai 100 karakter");
    }

    hasil.judul = input.judul.trim();
  }

  if (input.penulis !== undefined) {
    if (
      typeof input.penulis !== "string" ||
      input.penulis.trim().length === 0
    ) {
      throw validationError("Penulis buku wajib berupa teks dan tidak boleh kosong");
    }

    hasil.penulis = input.penulis.trim();
  }

  if (input.tahun !== undefined) {
    if (
      typeof input.tahun !== "number" ||
      !Number.isInteger(input.tahun) ||
      input.tahun < 1
    ) {
      throw validationError("Tahun harus berupa angka positif");
    }

    hasil.tahun = input.tahun;
  }

  if (input.stok !== undefined) {
    if (
      typeof input.stok !== "number" ||
      !Number.isInteger(input.stok) ||
      input.stok < 0
    ) {
      throw validationError("Stok harus berupa angka nol atau lebih");
    }

    hasil.stok = input.stok;
  }

  return hasil;
};

export const validasiFilter = (
  query: Record<string, unknown>,
): FilterBuku => {
  const filter: FilterBuku = {};

  if (query.judul !== undefined) {
    if (typeof query.judul !== "string") {
      throw validationError("Filter judul harus berupa teks");
    }

    filter.judul = query.judul;
  }

  if (query.penulis !== undefined) {
    if (typeof query.penulis !== "string") {
      throw validationError("Filter penulis harus berupa teks");
    }

    filter.penulis = query.penulis;
  }

  return filter;
};

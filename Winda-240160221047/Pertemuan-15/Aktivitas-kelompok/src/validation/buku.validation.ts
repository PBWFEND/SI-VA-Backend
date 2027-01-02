import { validationError } from "../errors/app-error.ts";
import type { DataBuku, FilterBuku } from "../service/buku.service.ts";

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

  if (input.judul.length > 100) {
    throw validationError("Judul buku maksimal 100 karakter");
  }

  if (
    typeof input.penulis !== "string" ||
    input.penulis.trim().length === 0
  ) {
    throw validationError("Penulis buku wajib diisi");
  }

  if (!Number.isInteger(input.tahun) || Number(input.tahun) < 1) {
    throw validationError("Tahun harus berupa angka positif");
  }

  if (!Number.isInteger(input.stok) || Number(input.stok) < 0) {
    throw validationError("Stok harus berupa angka nol atau lebih");
  }

  return {
    judul: input.judul.trim(),
    penulis: input.penulis.trim(),
    tahun: Number(input.tahun),
    stok: Number(input.stok),
  };
};

export const validasiFilter = (query: Record<string, unknown>): FilterBuku => {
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
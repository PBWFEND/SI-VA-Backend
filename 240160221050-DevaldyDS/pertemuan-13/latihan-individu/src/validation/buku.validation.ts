import { validationError } from "../errors/app-error.js";

export interface DataBukuBersih {
  judul: string;
  penulis: string;
  stok: number;
}

export interface FilterBuku {
  minStok?: number;
  judul?: string;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);

export const validasiDataBuku = (rawBody: unknown): DataBukuBersih => {
  if (!isRecord(rawBody)) {
    throw validationError(["body harus berupa object JSON"]);
  }

  const details: string[] = [];
  const judul = typeof rawBody.judul === "string" ? rawBody.judul.trim() : "";
  const penulis =
    typeof rawBody.penulis === "string" ? rawBody.penulis.trim() : "";

  if (judul === "") {
    details.push("judul wajib diisi");
  } else if (judul.length > 100) {
    details.push("judul maksimal 100 karakter");
  }

  if (penulis === "") {
    details.push("penulis wajib diisi");
  }

  let stok = 0;
  if (rawBody.stok !== undefined) {
    if (
      typeof rawBody.stok !== "number" ||
      !Number.isSafeInteger(rawBody.stok) ||
      rawBody.stok < 0
    ) {
      details.push("stok harus berupa bilangan bulat minimal 0");
    } else {
      stok = rawBody.stok;
    }
  }

  if (details.length > 0) {
    throw validationError(details);
  }

  return { judul, penulis, stok };
};

export const validasiFilter = (rawQuery: unknown): FilterBuku => {
  if (!isRecord(rawQuery)) return {};

  const hasil: FilterBuku = {};

  if (rawQuery.minStok !== undefined) {
    if (
      typeof rawQuery.minStok !== "string" ||
      !/^\d+$/.test(rawQuery.minStok)
    ) {
      throw validationError(["minStok harus berupa bilangan bulat minimal 0"]);
    }

    const angka = Number(rawQuery.minStok);
    if (!Number.isSafeInteger(angka)) {
      throw validationError(["minStok melebihi batas integer aman"]);
    }

    hasil.minStok = angka;
  }

  if (rawQuery.judul !== undefined) {
    if (typeof rawQuery.judul !== "string") {
      throw validationError(["judul harus berupa teks"]);
    }

    const trimmed = rawQuery.judul.trim();
    if (trimmed !== "") {
      hasil.judul = trimmed;
    }
  }

  return hasil;
};

export const validasiId = (rawId: unknown): number => {
  if (typeof rawId !== "string" || !/^[1-9]\d*$/.test(rawId)) {
    throw validationError(["id harus berupa bilangan bulat positif"]);
  }

  const id = Number(rawId);
  if (!Number.isSafeInteger(id)) {
    throw validationError(["id melebihi batas integer aman"]);
  }

  return id;
};

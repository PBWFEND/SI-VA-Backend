import { validationError } from "../errors/app-error.ts";

const MAX_INT_32 = 2_147_483_647;

export interface BukuInputBersih {
  judul: string;
  penulis: string;
  penerbit?: string;
  tahun: number;
  stok: number;
}

export function bacaId(raw: unknown): number {
  if (typeof raw !== "string" || !/^\d+$/.test(raw)) {
    throw validationError(["id harus berupa bilangan bulat positif"]);
  }
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id < 1 || id > MAX_INT_32) {
    throw validationError(["id di luar rentang valid"]);
  }
  return id;
}

export function validasiDataBuku(input: unknown): BukuInputBersih {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw validationError(["Body harus berupa objek JSON"]);
  }
  const record = input as Record<string, unknown>;
  const errors: string[] = [];

  const judul = typeof record.judul === "string" ? record.judul.trim() : "";
  if (typeof record.judul !== "string" || judul.length === 0) {
    errors.push("judul wajib diisi");
  } else if (judul.length > 100) {
    errors.push("judul maksimal 100 karakter");
  }

  const penulis = typeof record.penulis === "string" ? record.penulis.trim() : "";
  if (typeof record.penulis !== "string" || penulis.length === 0) {
    errors.push("penulis wajib diisi");
  } else if (penulis.length > 80) {
    errors.push("penulis maksimal 80 karakter");
  }

  let penerbit: string | undefined;
  if (record.penerbit !== undefined && record.penerbit !== null) {
    if (typeof record.penerbit !== "string" || record.penerbit.trim().length > 80) {
      errors.push("penerbit maksimal 80 karakter");
    } else if (record.penerbit.trim().length > 0) {
      penerbit = record.penerbit.trim();
    }
  }

  let tahun = 2024;
  if (record.tahun !== undefined) {
    if (
      typeof record.tahun !== "number" ||
      !Number.isSafeInteger(record.tahun) ||
      record.tahun < 1000 ||
      record.tahun > 2100
    ) {
      errors.push("tahun harus bilangan bulat 1000-2100");
    } else {
      tahun = record.tahun;
    }
  }

  let stok = 0;
  if (record.stok !== undefined) {
    if (
      typeof record.stok !== "number" ||
      !Number.isSafeInteger(record.stok) ||
      record.stok < 0 ||
      record.stok > MAX_INT_32
    ) {
      errors.push("stok harus bilangan bulat non-negatif");
    } else {
      stok = record.stok;
    }
  }

  if (errors.length > 0) throw validationError(errors, "Validasi buku gagal");
  return { judul, penulis, ...(penerbit !== undefined ? { penerbit } : {}), tahun, stok };
}

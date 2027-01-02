import { AppError, type DetailError } from "../errors/app-error.js";

export interface InputBukuBaru {
  judul: string;
  penulis: string;
  tahun: number;
  stok?: number;
}

export interface InputBukuUpdate {
  judul?: string;
  penulis?: string;
  tahun?: number;
  stok?: number;
}

const FIELD_BUKU = new Set(["judul", "penulis", "tahun", "stok"]);

export const parseIdBuku = (raw: string): number => {
  if (!/^[1-9]\d*$/.test(raw)) {
    throw new AppError(400, "VALIDATION_ERROR", "Parameter id harus bilangan bulat positif", [
      { field: "id", message: "Gunakan angka bulat >= 1" },
    ]);
  }
  return Number(raw);
};

export const validasiBukuBaru = (body: unknown): InputBukuBaru => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new AppError(400, "VALIDATION_ERROR", "Body harus berupa objek JSON");
  }

  const obj = body as Record<string, unknown>;
  const details: DetailError[] = [];

  for (const key of Object.keys(obj)) {
    if (!FIELD_BUKU.has(key)) {
      details.push({ field: key, message: "Field tidak diizinkan" });
    }
  }

  const judul = typeof obj.judul === "string" ? obj.judul.trim() : "";
  if (judul.length < 3 || judul.length > 150) {
    details.push({ field: "judul", message: "Judul wajib 3-150 karakter" });
  }

  const penulis = typeof obj.penulis === "string" ? obj.penulis.trim() : "";
  if (penulis.length < 3 || penulis.length > 100) {
    details.push({ field: "penulis", message: "Penulis wajib 3-100 karakter" });
  }

  const tahun = obj.tahun;
  if (
    typeof tahun !== "number" ||
    !Number.isInteger(tahun) ||
    tahun < 1000 ||
    tahun > 2100
  ) {
    details.push({ field: "tahun", message: "Tahun wajib integer 1000-2100" });
  }

  let stok = 0;
  if (obj.stok !== undefined) {
    if (
      typeof obj.stok !== "number" ||
      !Number.isInteger(obj.stok) ||
      obj.stok < 0
    ) {
      details.push({ field: "stok", message: "Stok wajib integer >= 0" });
    } else {
      stok = obj.stok;
    }
  }

  if (details.length > 0) {
    throw new AppError(400, "VALIDATION_ERROR", "Validasi input gagal", details);
  }

  return { judul, penulis, tahun, stok };
};

export const validasiBukuUpdate = (body: unknown): InputBukuUpdate => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new AppError(400, "VALIDATION_ERROR", "Body harus berupa objek JSON");
  }

  const obj = body as Record<string, unknown>;
  const keys = Object.keys(obj);
  if (keys.length === 0) {
    throw new AppError(400, "VALIDATION_ERROR", "Minimal satu field harus dikirim");
  }

  const details: DetailError[] = [];
  const hasil: InputBukuUpdate = {};

  for (const key of keys) {
    if (!FIELD_BUKU.has(key)) {
      details.push({ field: key, message: "Field tidak diizinkan" });
    }
  }

  if (obj.judul !== undefined) {
    if (typeof obj.judul !== "string" || obj.judul.trim().length < 3) {
      details.push({ field: "judul", message: "Judul minimal 3 karakter" });
    } else {
      hasil.judul = obj.judul.trim();
    }
  }

  if (obj.penulis !== undefined) {
    if (typeof obj.penulis !== "string" || obj.penulis.trim().length < 3) {
      details.push({ field: "penulis", message: "Penulis minimal 3 karakter" });
    } else {
      hasil.penulis = obj.penulis.trim();
    }
  }

  if (obj.tahun !== undefined) {
    if (
      typeof obj.tahun !== "number" ||
      !Number.isInteger(obj.tahun) ||
      obj.tahun < 1000 ||
      obj.tahun > 2100
    ) {
      details.push({ field: "tahun", message: "Tahun wajib integer 1000-2100" });
    } else {
      hasil.tahun = obj.tahun;
    }
  }

  if (obj.stok !== undefined) {
    if (
      typeof obj.stok !== "number" ||
      !Number.isInteger(obj.stok) ||
      obj.stok < 0
    ) {
      details.push({ field: "stok", message: "Stok wajib integer >= 0" });
    } else {
      hasil.stok = obj.stok;
    }
  }

  if (details.length > 0) {
    throw new AppError(400, "VALIDATION_ERROR", "Validasi update gagal", details);
  }

  return hasil;
};

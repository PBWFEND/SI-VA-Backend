import type { RequestHandler } from "express";
import { validationError } from "../errors/app-error.js";

export const MAX_INT32 = 2_147_483_647;

export interface DetailError {
  field: string;
  message: string;
}

export interface DataBukuBaru {
  judul: string;
  penulis: string;
  tahun: number;
  stok: number;
}

export type DataBukuUpdate = Partial<DataBukuBaru>;

type HasilValidasi<T> =
  | { ok: true; data: T }
  | { ok: false; details: DetailError[] };

const KUNCI_BUKU = new Set(["judul", "penulis", "tahun", "stok"]);

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const cekTeks = (
  obj: Record<string, unknown>,
  field: "judul" | "penulis",
  min: number,
  max: number,
  wajib: boolean,
  details: DetailError[],
): string | undefined => {
  if (!(field in obj) || obj[field] === undefined) {
    if (wajib) details.push({ field, message: `${field} wajib diisi` });
    return undefined;
  }
  const mentah = obj[field];
  if (typeof mentah !== "string") {
    details.push({ field, message: `${field} harus berupa teks` });
    return undefined;
  }
  const hasil = mentah.trim();
  if (hasil.length < min || hasil.length > max) {
    details.push({
      field,
      message: `${field === "judul" ? "Judul" : "Penulis"} harus terdiri dari ${min}-${max} karakter`,
    });
    return undefined;
  }
  return hasil;
};

const cekBilangan = (
  obj: Record<string, unknown>,
  field: "tahun" | "stok",
  min: number,
  max: number,
  wajib: boolean,
  details: DetailError[],
): number | undefined => {
  if (!(field in obj) || obj[field] === undefined) {
    if (wajib) details.push({ field, message: `${field} wajib diisi` });
    return undefined;
  }
  const nilai = obj[field];
  if (typeof nilai !== "number" || !Number.isInteger(nilai) || nilai < min || nilai > max) {
    details.push({ field, message: `${field} harus bilangan bulat ${min}-${max}` });
    return undefined;
  }
  return nilai;
};

export const validasiDataBukuBaru = (body: unknown): HasilValidasi<DataBukuBaru> => {
  if (!isPlainObject(body)) {
    return { ok: false, details: [{ field: "body", message: "Body harus berupa objek JSON" }] };
  }
  const details: DetailError[] = [];
  for (const key of Object.keys(body)) {
    if (!KUNCI_BUKU.has(key)) {
      details.push({ field: key, message: `Field "${key}" tidak diizinkan` });
    }
  }
  const judul = cekTeks(body, "judul", 3, 150, true, details);
  const penulis = cekTeks(body, "penulis", 3, 100, true, details);
  const tahun = cekBilangan(body, "tahun", 1000, 2100, true, details);
  const stok = cekBilangan(body, "stok", 0, MAX_INT32, false, details);

  if (details.length > 0 || judul === undefined || penulis === undefined || tahun === undefined) {
    return { ok: false, details };
  }
  return { ok: true, data: { judul, penulis, tahun, stok: stok ?? 0 } };
};

export const validasiDataBukuUpdate = (body: unknown): HasilValidasi<DataBukuUpdate> => {
  if (!isPlainObject(body)) {
    return { ok: false, details: [{ field: "body", message: "Body harus berupa objek JSON" }] };
  }
  const details: DetailError[] = [];
  const keys = Object.keys(body);
  if (keys.length === 0) {
    return {
      ok: false,
      details: [{ field: "body", message: "Minimal satu field wajib dikirim untuk pembaruan" }],
    };
  }
  for (const key of keys) {
    if (!KUNCI_BUKU.has(key)) {
      details.push({ field: key, message: `Field "${key}" tidak diizinkan` });
    }
  }
  const data: DataBukuUpdate = {};
  if ("judul" in body) {
    const v = cekTeks(body, "judul", 3, 150, true, details);
    if (v !== undefined) data.judul = v;
  }
  if ("penulis" in body) {
    const v = cekTeks(body, "penulis", 3, 100, true, details);
    if (v !== undefined) data.penulis = v;
  }
  if ("tahun" in body) {
    const v = cekBilangan(body, "tahun", 1000, 2100, true, details);
    if (v !== undefined) data.tahun = v;
  }
  if ("stok" in body) {
    const v = cekBilangan(body, "stok", 0, MAX_INT32, true, details);
    if (v !== undefined) data.stok = v;
  }

  if (details.length > 0) return { ok: false, details };
  return { ok: true, data };
};

export const validasiParamId = (raw: unknown): HasilValidasi<number> => {
  if (typeof raw !== "string" || !/^[1-9]\d*$/.test(raw)) {
    return { ok: false, details: [{ field: "id", message: `ID buku harus bilangan bulat 1-${MAX_INT32}` }] };
  }
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id < 1 || id > MAX_INT32) {
    return { ok: false, details: [{ field: "id", message: `ID buku harus bilangan bulat 1-${MAX_INT32}` }] };
  }
  return { ok: true, data: id };
};

export const validasiQueryMinStok = (raw: unknown): HasilValidasi<number | undefined> => {
  if (raw === undefined) return { ok: true, data: undefined };
  if (typeof raw !== "string" || !/^\d+$/.test(raw)) {
    return {
      ok: false,
      details: [{ field: "minStok", message: `minStok harus bilangan bulat 0-${MAX_INT32}` }],
    };
  }
  const nilai = Number(raw);
  if (!Number.isSafeInteger(nilai) || nilai < 0 || nilai > MAX_INT32) {
    return {
      ok: false,
      details: [{ field: "minStok", message: `minStok harus bilangan bulat 0-${MAX_INT32}` }],
    };
  }
  return { ok: true, data: nilai };
};

export const middlewareValidasiBukuBaru: RequestHandler = (req, _res, next) => {
  const hasil = validasiDataBukuBaru(req.body);
  if (!hasil.ok) {
    next(validationError(hasil.details, "Validasi input gagal"));
    return;
  }
  req.body = hasil.data;
  next();
};

export const middlewareValidasiBukuUpdate: RequestHandler = (req, _res, next) => {
  const hasil = validasiDataBukuUpdate(req.body);
  if (!hasil.ok) {
    next(validationError(hasil.details, "Validasi input gagal"));
    return;
  }
  req.body = hasil.data;
  next();
};

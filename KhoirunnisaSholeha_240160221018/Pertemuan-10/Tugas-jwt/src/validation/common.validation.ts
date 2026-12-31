import { validationError } from "../errors/app-error.ts";

export const pastikanObjek = (data: unknown): Record<string, unknown> => {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    throw validationError(["Request body harus berupa objek JSON"], "Format request tidak valid");
  }
  return data as Record<string, unknown>;
};

export const cekFieldTidakDikenal = (
  body: Record<string, unknown>,
  fieldDiizinkan: readonly string[],
  errors: string[],
): void => {
  for (const field of Object.keys(body)) {
    if (!fieldDiizinkan.includes(field)) {
      errors.push(`Field '${field}' tidak diizinkan`);
    }
  }
};

export const validasiTeksWajib = (
  nilai: unknown,
  namaField: string,
  minLength: number,
  maxLength: number,
  errors: string[],
): string => {
  if (typeof nilai !== "string") {
    errors.push(`${namaField} wajib berupa teks`);
    return "";
  }
  const bersih = nilai.trim();
  if (bersih.length < minLength) {
    errors.push(`${namaField} minimal ${minLength} karakter`);
    return "";
  }
  if (bersih.length > maxLength) {
    errors.push(`${namaField} maksimal ${maxLength} karakter`);
    return "";
  }
  return bersih;
};

export const validasiTanggalIso = (nilai: unknown): boolean => {
  if (typeof nilai !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(nilai)) {
    return false;
  }
  const timestamp = Date.parse(`${nilai}T00:00:00.000Z`);
  if (Number.isNaN(timestamp)) return false;
  return new Date(timestamp).toISOString().slice(0, 10) === nilai;
};

export const parsePagination = (query: Record<string, unknown>): { page: number; limit: number } => {
  const errors: string[] = [];
  let page = 1;
  let limit = 20;

  if (query.page !== undefined) {
    if (typeof query.page !== "string" || !/^\d+$/.test(query.page)) {
      errors.push("Parameter query 'page' harus berupa bilangan bulat positif");
    } else {
      const angka = Number(query.page);
      if (!Number.isSafeInteger(angka) || angka < 1) {
        errors.push("Parameter query 'page' minimal 1");
      } else {
        page = angka;
      }
    }
  }

  if (query.limit !== undefined) {
    if (typeof query.limit !== "string" || !/^\d+$/.test(query.limit)) {
      errors.push("Parameter query 'limit' harus berupa bilangan bulat positif");
    } else {
      const angka = Number(query.limit);
      if (!Number.isSafeInteger(angka) || angka < 1 || angka > 100) {
        errors.push("Parameter query 'limit' harus antara 1 dan 100");
      } else {
        limit = angka;
      }
    }
  }

  if (errors.length > 0) {
    throw validationError(errors);
  }

  return { page, limit };
};

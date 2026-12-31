import { validationError } from "../errors/app-error.ts";
import {
  cekFieldTidakDikenal,
  parsePagination,
  pastikanObjek,
  validasiTeksWajib,
} from "./common.validation.ts";

export interface CreateAnggotaInput {
  id_anggota: string;
  nama: string;
  nim: string;
  jabatan: string;
}

export interface UpdateAnggotaInput {
  nama?: string;
  nim?: string;
  jabatan?: string;
}

export interface FilterAnggota {
  search?: string;
  jabatan?: string;
  page: number;
  limit: number;
}

const ID_PATTERN = /^[A-Za-z0-9_-]{3,30}$/;
const NIM_PATTERN = /^\d{8,20}$/;

export const validasiIdAnggota = (id: unknown): string => {
  if (typeof id !== "string" || !ID_PATTERN.test(id.trim())) {
    throw validationError(["Parameter id_anggota harus 3–30 karakter (huruf, angka, _, -)"]);
  }
  return id.trim();
};

export const validasiCreateAnggota = (data: unknown): CreateAnggotaInput => {
  const body = pastikanObjek(data);
  const errors: string[] = [];

  cekFieldTidakDikenal(body, ["id_anggota", "nama", "nim", "jabatan"], errors);

  let id_anggota = "";
  if (typeof body.id_anggota !== "string" || !ID_PATTERN.test(body.id_anggota.trim())) {
    errors.push("id_anggota harus 3–30 karakter (huruf, angka, _, -)");
  } else {
    id_anggota = body.id_anggota.trim();
  }

  const nama = validasiTeksWajib(body.nama, "nama", 2, 100, errors);

  let nim = "";
  if (typeof body.nim !== "string" || !NIM_PATTERN.test(body.nim.trim())) {
    errors.push("nim harus berupa 8–20 digit angka");
  } else {
    nim = body.nim.trim();
  }

  const jabatan = validasiTeksWajib(body.jabatan, "jabatan", 2, 60, errors);

  if (errors.length > 0) {
    throw validationError(errors);
  }

  return { id_anggota, nama, nim, jabatan };
};

export const validasiUpdateAnggota = (data: unknown): UpdateAnggotaInput => {
  const body = pastikanObjek(data);
  const errors: string[] = [];

  if (Object.prototype.hasOwnProperty.call(body, "id_anggota")) {
    errors.push("Field 'id_anggota' tidak dapat diubah melalui PATCH");
  }

  const allowed = ["nama", "nim", "jabatan"] as const;
  cekFieldTidakDikenal(body, ["nama", "nim", "jabatan", "id_anggota"], errors);

  const provided = allowed.filter((field) => Object.prototype.hasOwnProperty.call(body, field));
  if (provided.length === 0 && errors.length === 0) {
    errors.push("Isi minimal satu field untuk diperbarui (nama, nim, atau jabatan)");
  }

  const hasil: UpdateAnggotaInput = {};

  if (Object.prototype.hasOwnProperty.call(body, "nama")) {
    hasil.nama = validasiTeksWajib(body.nama, "nama", 2, 100, errors);
  }

  if (Object.prototype.hasOwnProperty.call(body, "nim")) {
    if (typeof body.nim !== "string" || !NIM_PATTERN.test(body.nim.trim())) {
      errors.push("nim harus berupa 8–20 digit angka");
    } else {
      hasil.nim = body.nim.trim();
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, "jabatan")) {
    hasil.jabatan = validasiTeksWajib(body.jabatan, "jabatan", 2, 60, errors);
  }

  if (errors.length > 0) {
    throw validationError(errors);
  }

  return hasil;
};

export const validasiFilterAnggota = (query: Record<string, unknown>): FilterAnggota => {
  const errors: string[] = [];
  const hasil: FilterAnggota = {
    ...parsePagination(query),
  };

  if (query.search !== undefined) {
    if (typeof query.search !== "string" || query.search.trim().length > 100) {
      errors.push("Parameter query 'search' harus berupa teks maksimal 100 karakter");
    } else if (query.search.trim() !== "") {
      hasil.search = query.search.trim();
    }
  }

  if (query.jabatan !== undefined) {
    if (typeof query.jabatan !== "string" || query.jabatan.trim().length > 60) {
      errors.push("Parameter query 'jabatan' harus berupa teks maksimal 60 karakter");
    } else if (query.jabatan.trim() !== "") {
      hasil.jabatan = query.jabatan.trim();
    }
  }

  if (errors.length > 0) {
    throw validationError(errors);
  }

  return hasil;
};

import { validationError } from "../errors/app-error.ts";
import {
  cekFieldTidakDikenal,
  parsePagination,
  pastikanObjek,
  validasiTanggalIso,
  validasiTeksWajib,
} from "./common.validation.ts";

export const STATUS_ABSENSI = ["Hadir", "Izin", "Sakit"] as const;
export type StatusAbsensi = (typeof STATUS_ABSENSI)[number];

export interface CreateAbsensiInput {
  id_absensi: string;
  id_anggota: string;
  kegiatan: string;
  tanggal: string;
  status: StatusAbsensi;
  keterangan?: string;
}

export interface UpdateAbsensiInput {
  id_anggota?: string;
  kegiatan?: string;
  tanggal?: string;
  status?: StatusAbsensi;
  keterangan?: string | null;
}

export interface FilterAbsensi {
  status?: StatusAbsensi;
  kegiatan?: string;
  id_anggota?: string;
  tanggal?: string;
  page: number;
  limit: number;
}

const ID_PATTERN = /^[A-Za-z0-9_-]{3,30}$/;

export const validasiIdAbsensi = (id: unknown): string => {
  if (typeof id !== "string" || !ID_PATTERN.test(id.trim())) {
    throw validationError(["Parameter id_absensi harus 3–30 karakter (huruf, angka, _, -)"]);
  }
  return id.trim();
};

export const validasiCreateAbsensi = (data: unknown): CreateAbsensiInput => {
  const body = pastikanObjek(data);
  const errors: string[] = [];

  cekFieldTidakDikenal(
    body,
    ["id_absensi", "id_anggota", "kegiatan", "tanggal", "status", "keterangan"],
    errors,
  );

  let id_absensi = "";
  if (typeof body.id_absensi !== "string" || !ID_PATTERN.test(body.id_absensi.trim())) {
    errors.push("id_absensi harus 3–30 karakter (huruf, angka, _, -)");
  } else {
    id_absensi = body.id_absensi.trim();
  }

  let id_anggota = "";
  if (typeof body.id_anggota !== "string" || !ID_PATTERN.test(body.id_anggota.trim())) {
    errors.push("id_anggota harus 3–30 karakter (huruf, angka, _, -)");
  } else {
    id_anggota = body.id_anggota.trim();
  }

  const kegiatan = validasiTeksWajib(body.kegiatan, "kegiatan", 3, 120, errors);

  let tanggal = "";
  if (!validasiTanggalIso(body.tanggal)) {
    errors.push("tanggal wajib menggunakan format kalender valid YYYY-MM-DD");
  } else {
    tanggal = body.tanggal as string;
  }

  let status: StatusAbsensi = "Hadir";
  if (
    typeof body.status !== "string" ||
    !(STATUS_ABSENSI as readonly string[]).includes(body.status)
  ) {
    errors.push(`status wajib salah satu dari: ${STATUS_ABSENSI.join(", ")}`);
  } else {
    status = body.status as StatusAbsensi;
  }

  let keterangan: string | undefined;
  if (body.keterangan !== undefined && body.keterangan !== null) {
    if (typeof body.keterangan !== "string" || body.keterangan.trim().length > 250) {
      errors.push("keterangan harus berupa teks maksimal 250 karakter");
    } else if (body.keterangan.trim() !== "") {
      keterangan = body.keterangan.trim();
    }
  }

  if (errors.length > 0) {
    throw validationError(errors);
  }

  return keterangan !== undefined
    ? { id_absensi, id_anggota, kegiatan, tanggal, status, keterangan }
    : { id_absensi, id_anggota, kegiatan, tanggal, status };
};

export const validasiUpdateAbsensi = (data: unknown): UpdateAbsensiInput => {
  const body = pastikanObjek(data);
  const errors: string[] = [];

  if (Object.prototype.hasOwnProperty.call(body, "id_absensi")) {
    errors.push("Field 'id_absensi' tidak dapat diubah melalui PATCH");
  }

  const allowed = ["id_anggota", "kegiatan", "tanggal", "status", "keterangan"] as const;
  cekFieldTidakDikenal(
    body,
    ["id_absensi", "id_anggota", "kegiatan", "tanggal", "status", "keterangan"],
    errors,
  );

  const provided = allowed.filter((field) => Object.prototype.hasOwnProperty.call(body, field));
  if (provided.length === 0 && errors.length === 0) {
    errors.push(
      "Isi minimal satu field untuk diperbarui (id_anggota, kegiatan, tanggal, status, atau keterangan)",
    );
  }

  const hasil: UpdateAbsensiInput = {};

  if (Object.prototype.hasOwnProperty.call(body, "id_anggota")) {
    if (typeof body.id_anggota !== "string" || !ID_PATTERN.test(body.id_anggota.trim())) {
      errors.push("id_anggota harus 3–30 karakter (huruf, angka, _, -)");
    } else {
      hasil.id_anggota = body.id_anggota.trim();
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, "kegiatan")) {
    hasil.kegiatan = validasiTeksWajib(body.kegiatan, "kegiatan", 3, 120, errors);
  }

  if (Object.prototype.hasOwnProperty.call(body, "tanggal")) {
    if (!validasiTanggalIso(body.tanggal)) {
      errors.push("tanggal wajib menggunakan format kalender valid YYYY-MM-DD");
    } else {
      hasil.tanggal = body.tanggal as string;
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, "status")) {
    if (
      typeof body.status !== "string" ||
      !(STATUS_ABSENSI as readonly string[]).includes(body.status)
    ) {
      errors.push(`status wajib salah satu dari: ${STATUS_ABSENSI.join(", ")}`);
    } else {
      hasil.status = body.status as StatusAbsensi;
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, "keterangan")) {
    if (body.keterangan === null) {
      hasil.keterangan = null;
    } else if (typeof body.keterangan !== "string" || body.keterangan.trim().length > 250) {
      errors.push("keterangan harus berupa teks maksimal 250 karakter atau null");
    } else {
      hasil.keterangan = body.keterangan.trim() === "" ? null : body.keterangan.trim();
    }
  }

  if (errors.length > 0) {
    throw validationError(errors);
  }

  return hasil;
};

export const validasiFilterAbsensi = (query: Record<string, unknown>): FilterAbsensi => {
  const errors: string[] = [];
  const hasil: FilterAbsensi = {
    ...parsePagination(query),
  };

  if (query.status !== undefined) {
    if (
      typeof query.status !== "string" ||
      !(STATUS_ABSENSI as readonly string[]).includes(query.status)
    ) {
      errors.push(`Parameter query 'status' harus salah satu dari: ${STATUS_ABSENSI.join(", ")}`);
    } else {
      hasil.status = query.status as StatusAbsensi;
    }
  }

  if (query.kegiatan !== undefined) {
    if (
      typeof query.kegiatan !== "string" ||
      query.kegiatan.trim() === "" ||
      query.kegiatan.trim().length > 120
    ) {
      errors.push("Parameter query 'kegiatan' harus berupa teks 1–120 karakter");
    } else {
      hasil.kegiatan = query.kegiatan.trim();
    }
  }

  if (query.id_anggota !== undefined) {
    if (typeof query.id_anggota !== "string" || !ID_PATTERN.test(query.id_anggota.trim())) {
      errors.push("Parameter query 'id_anggota' tidak valid");
    } else {
      hasil.id_anggota = query.id_anggota.trim();
    }
  }

  if (query.tanggal !== undefined) {
    if (!validasiTanggalIso(query.tanggal)) {
      errors.push("Parameter query 'tanggal' wajib berformat YYYY-MM-DD");
    } else {
      hasil.tanggal = query.tanggal as string;
    }
  }

  if (errors.length > 0) {
    throw validationError(errors);
  }

  return hasil;
};

/**
 * Pertemuan 13 — Modul validasi murni (pure functions) untuk Resource Absensi & Auth.
 * Dapat diuji secara langsung melalui unit test maupun dipanggil dari controller & middleware.
 */

import { validationError } from "../errors/app-error.ts";
import type { AbsensiFilter, CreateAbsensiDTO, UpdateAbsensiDTO } from "../service/absensi.service.ts";

export const statusValid = ["Hadir", "Izin", "Sakit", "Alpa"] as const;

export const BATAS_NAMA_MIN = 2;
export const BATAS_NAMA_MAKS = 100;
export const BATAS_KETERANGAN_MAKS = 255;

const hasControlChars = (val: string) => /[\u0000-\u001f\u007f]/.test(val);

export const normalisasiStatus = (nilai: string): (typeof statusValid)[number] | null => {
  const normal = nilai.trim().toLowerCase();
  const cocok = statusValid.find((s) => s.toLowerCase() === normal);
  return cocok ?? null;
};

export function validasiId(idParam: unknown): number | null {
  if (typeof idParam !== "string" || !/^\d+$/.test(idParam.trim())) {
    return null;
  }

  const num = Number(idParam.trim());
  return Number.isSafeInteger(num) && num > 0 && num <= 2_147_483_647 ? num : null;
}

export function wajibIdValid(idParam: unknown): number {
  const id = validasiId(idParam);
  if (id === null) {
    throw validationError("ID absensi harus berupa bilangan bulat positif yang valid");
  }
  return id;
}

export function validasiQueryAbsensiParams(query: Record<string, unknown>): AbsensiFilter {
  const { status, nim, tanggal } = query;
  const errors: string[] = [];
  const hasil: AbsensiFilter = {};

  if (status !== undefined) {
    if (typeof status !== "string") {
      errors.push("Parameter query 'status' harus berupa teks tunggal");
    } else {
      const statusNormal = normalisasiStatus(status);
      if (!statusNormal) {
        errors.push("Parameter query 'status' harus berupa salah satu dari: Hadir, Izin, Sakit, Alpa");
      } else {
        hasil.status = statusNormal;
      }
    }
  }

  if (nim !== undefined) {
    if (typeof nim !== "string") {
      errors.push("Parameter query 'nim' harus berupa teks tunggal");
    } else {
      const trimmed = nim.trim();
      if (trimmed.length === 0 || trimmed.length > 20) {
        errors.push("Parameter query 'nim' harus 1 hingga 20 karakter");
      } else if (hasControlChars(trimmed)) {
        errors.push("Parameter query 'nim' tidak boleh memuat karakter kontrol");
      } else {
        hasil.nim = trimmed;
      }
    }
  }

  if (tanggal !== undefined) {
    if (
      typeof tanggal !== "string" ||
      tanggal.length > 35 ||
      hasControlChars(tanggal) ||
      isNaN(Date.parse(tanggal))
    ) {
      errors.push("Parameter query 'tanggal' harus berupa format tanggal yang valid (YYYY-MM-DD)");
    } else {
      hasil.tanggal = tanggal;
    }
  }

  if (errors.length > 0) {
    throw validationError("Validasi query gagal", errors);
  }

  return hasil;
}

export function validasiAbsensiBaru(body: unknown): CreateAbsensiDTO {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError("Request body harus berupa objek JSON yang valid");
  }

  const allowedKeys = new Set(["nim", "nama", "tanggal", "status", "keterangan"]);
  const unknownKey = Object.keys(body).find((k) => !allowedKeys.has(k));
  if (unknownKey) {
    throw validationError(`Field '${unknownKey}' tidak diizinkan`);
  }

  const { nim, nama, tanggal, status, keterangan } = body as Record<string, unknown>;
  const errors: string[] = [];

  if (typeof nim !== "string" || !/^\d{8,15}$/.test(nim.trim())) {
    errors.push("Field 'nim' wajib berupa angka 8 hingga 15 digit");
  }

  if (
    typeof nama !== "string" ||
    nama.trim().length < BATAS_NAMA_MIN ||
    nama.trim().length > BATAS_NAMA_MAKS ||
    hasControlChars(nama)
  ) {
    errors.push(
      `Field 'nama' wajib berupa teks ${BATAS_NAMA_MIN} hingga ${BATAS_NAMA_MAKS} karakter tanpa karakter kontrol`
    );
  }

  if (typeof tanggal !== "string" || tanggal.length > 35 || isNaN(Date.parse(tanggal))) {
    errors.push("Field 'tanggal' wajib berupa format tanggal yang valid (misal: 2026-11-23)");
  }

  const statusNormal = typeof status === "string" ? normalisasiStatus(status) : null;
  if (!statusNormal) {
    errors.push("Field 'status' wajib salah satu dari: Hadir, Izin, Sakit, Alpa");
  }

  if (keterangan !== undefined && keterangan !== null) {
    if (
      typeof keterangan !== "string" ||
      keterangan.trim().length > BATAS_KETERANGAN_MAKS ||
      hasControlChars(keterangan)
    ) {
      errors.push(`Field 'keterangan' harus berupa teks maksimal ${BATAS_KETERANGAN_MAKS} karakter`);
    }
  }

  if (errors.length > 0 || !statusNormal) {
    throw validationError("Validasi gagal", errors);
  }

  return {
    nim: (nim as string).trim(),
    nama: (nama as string).trim(),
    tanggal: new Date(tanggal as string),
    status: statusNormal,
    keterangan: typeof keterangan === "string" ? keterangan.trim() : null,
  };
}

export function validasiAbsensiUpdate(body: unknown): UpdateAbsensiDTO {
  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).length === 0) {
    throw validationError("Request body tidak boleh kosong untuk pembaruan data absensi");
  }

  const allowedKeys = new Set(["nim", "nama", "tanggal", "status", "keterangan"]);
  const unknownKey = Object.keys(body).find((k) => !allowedKeys.has(k));
  if (unknownKey) {
    throw validationError(`Field '${unknownKey}' tidak diizinkan`);
  }

  const { nim, nama, tanggal, status, keterangan } = body as Record<string, unknown>;
  const updateDTO: UpdateAbsensiDTO = {};
  const errors: string[] = [];

  if (nim !== undefined) {
    if (typeof nim !== "string" || !/^\d{8,15}$/.test(nim.trim())) {
      errors.push("Field 'nim' harus berupa angka 8 hingga 15 digit");
    } else {
      updateDTO.nim = nim.trim();
    }
  }

  if (nama !== undefined) {
    if (
      typeof nama !== "string" ||
      nama.trim().length < BATAS_NAMA_MIN ||
      nama.trim().length > BATAS_NAMA_MAKS ||
      hasControlChars(nama)
    ) {
      errors.push(`Field 'nama' harus berupa teks ${BATAS_NAMA_MIN} hingga ${BATAS_NAMA_MAKS} karakter`);
    } else {
      updateDTO.nama = nama.trim();
    }
  }

  if (tanggal !== undefined) {
    if (typeof tanggal !== "string" || tanggal.length > 35 || isNaN(Date.parse(tanggal))) {
      errors.push("Field 'tanggal' harus berupa format tanggal yang valid");
    } else {
      updateDTO.tanggal = new Date(tanggal);
    }
  }

  if (status !== undefined) {
    const statusNormal = typeof status === "string" ? normalisasiStatus(status) : null;
    if (!statusNormal) {
      errors.push("Field 'status' harus salah satu dari: Hadir, Izin, Sakit, Alpa");
    } else {
      updateDTO.status = statusNormal;
    }
  }

  if (keterangan !== undefined) {
    if (
      keterangan !== null &&
      (typeof keterangan !== "string" ||
        keterangan.trim().length > BATAS_KETERANGAN_MAKS ||
        hasControlChars(keterangan))
    ) {
      errors.push(`Field 'keterangan' harus berupa teks maksimal ${BATAS_KETERANGAN_MAKS} karakter atau null`);
    } else {
      updateDTO.keterangan = typeof keterangan === "string" ? keterangan.trim() : null;
    }
  }

  if (errors.length > 0) {
    throw validationError("Validasi gagal", errors);
  }

  return updateDTO;
}

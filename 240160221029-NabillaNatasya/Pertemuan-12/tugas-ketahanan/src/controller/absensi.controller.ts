/**
 * Pertemuan 12 — Controller Absensi menggunakan Express 5 async propagation & AppError terpusat.
 */

import type { Request, Response } from "express";
import { validationError } from "../errors/app-error.ts";
import { absensiService, type CreateAbsensiDTO, type UpdateAbsensiDTO } from "../service/absensi.service.ts";
import { statusValid, type RequestDivalidasi } from "../middleware/validation.middleware.ts";

const hasControlChars = (val: string) => /[\u0000-\u001f\u007f]/.test(val);

export function validasiId(idParam: unknown): number | null {
  if (typeof idParam !== "string" || !/^\d+$/.test(idParam.trim())) {
    return null;
  }

  const num = Number(idParam.trim());
  return Number.isSafeInteger(num) && num > 0 && num <= 2_147_483_647 ? num : null;
}

const wajibIdValid = (idParam: unknown): number => {
  const id = validasiId(idParam);
  if (id === null) {
    throw validationError("ID absensi harus berupa bilangan bulat positif yang valid");
  }
  return id;
};

export const getAll = async (req: Request, res: Response) => {
  const filters = (req as RequestDivalidasi).queryTervalidasi ?? {};
  const data = await absensiService.findAll(filters);

  return res.status(200).json({
    success: true,
    message: "Daftar absensi berhasil diambil",
    total: data.length,
    data,
  });
};

export const getById = async (req: Request, res: Response) => {
  const id = wajibIdValid(req.params.id);
  const data = await absensiService.findById(id);

  return res.status(200).json({
    success: true,
    message: "Detail absensi berhasil diambil",
    data,
  });
};

export const create = async (req: Request, res: Response) => {
  if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
    throw validationError("Request body harus berupa objek JSON yang valid");
  }

  const allowedKeys = new Set(["nim", "nama", "tanggal", "status", "keterangan"]);
  const unknownKey = Object.keys(req.body).find((k) => !allowedKeys.has(k));
  if (unknownKey) {
    throw validationError(`Field '${unknownKey}' tidak diizinkan`);
  }

  const { nim, nama, tanggal, status, keterangan } = req.body as Record<string, unknown>;
  const errors: string[] = [];

  if (typeof nim !== "string" || !/^\d{8,15}$/.test(nim.trim())) {
    errors.push("Field 'nim' wajib berupa angka 8 hingga 15 digit");
  }

  if (typeof nama !== "string" || nama.trim().length < 2 || nama.trim().length > 100 || hasControlChars(nama)) {
    errors.push("Field 'nama' wajib berupa teks 2 hingga 100 karakter tanpa karakter kontrol");
  }

  if (typeof tanggal !== "string" || tanggal.length > 35 || isNaN(Date.parse(tanggal))) {
    errors.push("Field 'tanggal' wajib berupa format tanggal yang valid (misal: 2026-11-23)");
  }

  if (typeof status !== "string" || !statusValid.includes(status.trim() as (typeof statusValid)[number])) {
    errors.push("Field 'status' wajib salah satu dari: Hadir, Izin, Sakit, Alpa");
  }

  if (keterangan !== undefined && keterangan !== null) {
    if (typeof keterangan !== "string" || keterangan.trim().length > 255 || hasControlChars(keterangan)) {
      errors.push("Field 'keterangan' harus berupa teks maksimal 255 karakter");
    }
  }

  if (errors.length > 0) {
    throw validationError("Validasi gagal", errors);
  }

  const payload: CreateAbsensiDTO = {
    nim: (nim as string).trim(),
    nama: (nama as string).trim(),
    tanggal: new Date(tanggal as string),
    status: (status as string).trim(),
    keterangan: typeof keterangan === "string" ? keterangan.trim() : null,
  };

  const data = await absensiService.create(payload);

  return res.status(201).json({
    success: true,
    message: "Data absensi berhasil ditambahkan",
    data,
  });
};

export const update = async (req: Request, res: Response) => {
  const id = wajibIdValid(req.params.id);

  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body) || Object.keys(req.body).length === 0) {
    throw validationError("Request body tidak boleh kosong untuk pembaruan data absensi");
  }

  const allowedKeys = new Set(["nim", "nama", "tanggal", "status", "keterangan"]);
  const unknownKey = Object.keys(req.body).find((k) => !allowedKeys.has(k));
  if (unknownKey) {
    throw validationError(`Field '${unknownKey}' tidak diizinkan`);
  }

  const { nim, nama, tanggal, status, keterangan } = req.body as Record<string, unknown>;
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
    if (typeof nama !== "string" || nama.trim().length < 2 || nama.trim().length > 100 || hasControlChars(nama)) {
      errors.push("Field 'nama' harus berupa teks 2 hingga 100 karakter");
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
    if (typeof status !== "string" || !statusValid.includes(status.trim() as (typeof statusValid)[number])) {
      errors.push("Field 'status' harus salah satu dari: Hadir, Izin, Sakit, Alpa");
    } else {
      updateDTO.status = status.trim();
    }
  }

  if (keterangan !== undefined) {
    if (keterangan !== null && (typeof keterangan !== "string" || keterangan.trim().length > 255 || hasControlChars(keterangan))) {
      errors.push("Field 'keterangan' harus berupa teks maksimal 255 karakter atau null");
    } else {
      updateDTO.keterangan = typeof keterangan === "string" ? keterangan.trim() : null;
    }
  }

  if (errors.length > 0) {
    throw validationError("Validasi gagal", errors);
  }

  const data = await absensiService.update(id, updateDTO);

  return res.status(200).json({
    success: true,
    message: "Data absensi berhasil diperbarui",
    data,
  });
};

export const deleteById = async (req: Request, res: Response) => {
  const id = wajibIdValid(req.params.id);
  await absensiService.deleteById(id);
  return res.status(204).send();
};

export const absensiController = {
  getAll,
  getById,
  create,
  update,
  delete: deleteById,
};

export default absensiController;

import type { RequestHandler } from "express";
import * as anggotaService from "../service/anggota.service.ts";
import { validationError } from "../errors/app-error.ts";
import type { RequestDenganKonteks } from "../middleware/request-context.middleware.ts";

const NIM_REGEX = /^\d{8,15}$/;
const MAX_INT32 = 2_147_483_647;
const reqId = (req: unknown): string => (req as RequestDenganKonteks).requestId ?? "-";

function validasiAnggota(data: unknown, partial = false): string[] {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return ["Body harus berupa object JSON"];
  }

  const body = data as Record<string, unknown>;
  const fieldWajib = ["nama", "nim", "jurusan"];
  const fieldDikirim = Object.keys(body);

  if (fieldDikirim.length === 0) {
    return ["Data tidak boleh kosong"];
  }

  const fieldTidakDikenal = fieldDikirim.find((f) => !fieldWajib.includes(f));
  if (fieldTidakDikenal) {
    return [`Field '${fieldTidakDikenal}' tidak diizinkan`];
  }

  const errors: string[] = [];
  for (const field of fieldDikirim) {
    const value = body[field];
    if (typeof value !== "string" || value.trim() === "") {
      errors.push(`Field '${field}' harus berupa teks dan tidak boleh kosong`);
      continue;
    }
    const trimmed = value.trim();
    if (field === "nama" && (trimmed.length < 2 || trimmed.length > 100)) {
      errors.push("Field 'nama' harus memiliki panjang 2 sampai 100 karakter");
    }
    if (field === "nim" && !NIM_REGEX.test(trimmed)) {
      errors.push("Field 'nim' harus berisi 8 sampai 15 digit angka");
    }
    if (field === "jurusan" && (trimmed.length < 2 || trimmed.length > 80)) {
      errors.push("Field 'jurusan' harus memiliki panjang 2 sampai 80 karakter");
    }
  }

  if (!partial) {
    for (const f of fieldWajib) {
      if (!Object.prototype.hasOwnProperty.call(body, f)) {
        errors.push(`Field '${f}' wajib diisi`);
      }
    }
  }

  return errors;
}

function parsePositiveId(id: unknown): number {
  if (typeof id !== "string" || !/^\d+$/.test(id)) {
    throw validationError(["ID anggota tidak valid"]);
  }
  const num = Number(id);
  if (!Number.isSafeInteger(num) || num <= 0 || num > MAX_INT32) {
    throw validationError(["ID anggota di luar rentang yang diizinkan"]);
  }
  return num;
}

export const getAllAnggota: RequestHandler = async (req, res) => {
  const data = await anggotaService.findAll();
  return res.status(200).json({
    success: true,
    total: data.length,
    data,
    requestId: reqId(req),
  });
};

export const getAnggotaById: RequestHandler = async (req, res) => {
  const id = parsePositiveId(req.params.id);
  const data = await anggotaService.findById(id);
  return res.status(200).json({
    success: true,
    data,
    requestId: reqId(req),
  });
};

export const createAnggota: RequestHandler = async (req, res) => {
  const errors = validasiAnggota(req.body);
  if (errors.length > 0) {
    throw validationError(errors, "Data anggota tidak valid");
  }
  const body = req.body as { nama: string; nim: string; jurusan: string };
  const data = await anggotaService.create({
    nama: body.nama.trim(),
    nim: body.nim.trim(),
    jurusan: body.jurusan.trim(),
  });
  return res.status(201).json({
    success: true,
    message: "Anggota berhasil ditambahkan",
    data,
    requestId: reqId(req),
  });
};

export const updateAnggota: RequestHandler = async (req, res) => {
  const id = parsePositiveId(req.params.id);
  const errors = validasiAnggota(req.body, true);
  if (errors.length > 0) {
    throw validationError(errors, "Data pembaruan anggota tidak valid");
  }

  const body = req.body as Record<string, string>;
  const dataUpdate: { nama?: string; nim?: string; jurusan?: string } = {};
  if (typeof body.nama === "string") dataUpdate.nama = body.nama.trim();
  if (typeof body.nim === "string") dataUpdate.nim = body.nim.trim();
  if (typeof body.jurusan === "string") dataUpdate.jurusan = body.jurusan.trim();

  const data = await anggotaService.update(id, dataUpdate);
  return res.status(200).json({
    success: true,
    message: "Data anggota berhasil diperbarui",
    data,
    requestId: reqId(req),
  });
};

export const deleteAnggota: RequestHandler = async (req, res) => {
  const id = parsePositiveId(req.params.id);
  await anggotaService.delete(id);
  return res.status(204).end();
};

export const anggotaController = {
  getAllAnggota,
  getAnggotaById,
  createAnggota,
  updateAnggota,
  deleteAnggota,
};

export default anggotaController;

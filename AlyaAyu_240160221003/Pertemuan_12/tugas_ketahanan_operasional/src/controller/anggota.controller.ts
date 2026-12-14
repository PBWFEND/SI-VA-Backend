import type { RequestHandler } from "express";
import { validationError } from "../errors/app-error.ts";
import * as anggotaService from "../service/anggota.service.ts";
import type { CreateAnggotaDTO, UpdateAnggotaDTO } from "../service/anggota.service.ts";

const bacaId = (id: unknown): number => {
  if (typeof id !== "string" || !/^\d+$/.test(id) || Number(id) <= 0) {
    throw validationError(["ID anggota tidak valid"]);
  }
  return Number(id);
};

const validasiAnggota = (data: unknown, partial = false): Record<string, string> => {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    throw validationError(["Body harus berupa object JSON"]);
  }

  const body = data as Record<string, unknown>;
  const fieldWajib = ["nama", "nim", "jurusan"];
  const fieldDikirim = Object.keys(body);

  if (fieldDikirim.length === 0) {
    throw validationError(["Data tidak boleh kosong"]);
  }

  const fieldTidakDikenal = fieldDikirim.find((field) => !fieldWajib.includes(field));
  if (fieldTidakDikenal) {
    throw validationError([`Field '${fieldTidakDikenal}' tidak diizinkan`]);
  }

  const errors: string[] = [];
  for (const field of fieldDikirim) {
    if (typeof body[field] !== "string" || (body[field] as string).trim() === "") {
      errors.push(`Field '${field}' harus berupa teks dan tidak boleh kosong`);
    }
  }

  if (!partial) {
    for (const field of fieldWajib) {
      if (!Object.hasOwn(body, field) || typeof body[field] !== "string" || (body[field] as string).trim() === "") {
        if (!errors.some((e) => e.includes(`'${field}'`))) {
          errors.push(`Field '${field}' wajib diisi`);
        }
      }
    }
  }

  if (errors.length > 0) {
    throw validationError(errors);
  }

  const hasil: Record<string, string> = {};
  for (const field of fieldDikirim) {
    hasil[field] = (body[field] as string).trim();
  }
  return hasil;
};

export const getAllAnggota: RequestHandler = async (_req, res) => {
  const data = await anggotaService.findAll();
  res.status(200).json({ success: true, total: data.length, data });
};

export const getAnggotaById: RequestHandler = async (req, res) => {
  const data = await anggotaService.findById(bacaId(req.params.id));
  res.status(200).json({ success: true, data });
};

export const createAnggota: RequestHandler = async (req, res) => {
  const payload = validasiAnggota(req.body, false) as CreateAnggotaDTO;
  const data = await anggotaService.create(payload);
  res.status(201).json({ success: true, message: "Anggota berhasil ditambahkan", data });
};

export const updateAnggota: RequestHandler = async (req, res) => {
  const id = bacaId(req.params.id);
  const payload = validasiAnggota(req.body, true) as UpdateAnggotaDTO;
  const data = await anggotaService.update(id, payload);
  res.status(200).json({ success: true, message: "Data anggota berhasil diperbarui", data });
};

export const deleteAnggota: RequestHandler = async (req, res) => {
  await anggotaService.delete(bacaId(req.params.id));
  res.status(204).end();
};

export const anggotaController = {
  getAllAnggota,
  getAnggotaById,
  createAnggota,
  updateAnggota,
  deleteAnggota,
};

export default anggotaController;

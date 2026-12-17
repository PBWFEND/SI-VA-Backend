import type { RequestHandler } from "express";
import * as anggotaService from "../service/anggota.service.ts";
import {
  parsePositiveIntId,
  validasiDataAnggota,
  validasiUpdateAnggota,
} from "../validation/perpustakaan.validation.ts";
import type { RequestDenganKonteks } from "../middleware/request-context.middleware.ts";

const reqId = (req: unknown): string => (req as RequestDenganKonteks).requestId ?? "-";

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
  const id = parsePositiveIntId(req.params.id, "ID anggota");
  const data = await anggotaService.findById(id);
  return res.status(200).json({
    success: true,
    data,
    requestId: reqId(req),
  });
};

export const createAnggota: RequestHandler = async (req, res) => {
  const payload = validasiDataAnggota(req.body);
  const data = await anggotaService.create(payload);
  return res.status(201).json({
    success: true,
    message: "Anggota berhasil ditambahkan",
    data,
    requestId: reqId(req),
  });
};

export const updateAnggota: RequestHandler = async (req, res) => {
  const id = parsePositiveIntId(req.params.id, "ID anggota");
  const payload = validasiUpdateAnggota(req.body);
  const data = await anggotaService.update(id, payload);
  return res.status(200).json({
    success: true,
    message: "Data anggota berhasil diperbarui",
    data,
    requestId: reqId(req),
  });
};

export const deleteAnggota: RequestHandler = async (req, res) => {
  const id = parsePositiveIntId(req.params.id, "ID anggota");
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

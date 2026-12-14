import type { RequestHandler } from "express";
import * as anggotaService from "../service/anggota.service.ts";
import type { CreateAnggotaDTO, UpdateAnggotaDTO } from "../service/anggota.service.ts";
import { bacaIdAnggota, validasiAnggota } from "../validation/anggota.validation.ts";

export const getAllAnggota: RequestHandler = async (_req, res) => {
  const data = await anggotaService.findAll();
  res.status(200).json({ success: true, total: data.length, data });
};

export const getAnggotaById: RequestHandler = async (req, res) => {
  const data = await anggotaService.findById(bacaIdAnggota(req.params.id));
  res.status(200).json({ success: true, data });
};

export const createAnggota: RequestHandler = async (req, res) => {
  const payload = validasiAnggota(req.body, false) as CreateAnggotaDTO;
  const data = await anggotaService.create(payload);
  res.status(201).json({ success: true, message: "Anggota berhasil ditambahkan", data });
};

export const updateAnggota: RequestHandler = async (req, res) => {
  const id = bacaIdAnggota(req.params.id);
  const payload = validasiAnggota(req.body, true) as UpdateAnggotaDTO;
  const data = await anggotaService.update(id, payload);
  res.status(200).json({ success: true, message: "Data anggota berhasil diperbarui", data });
};

export const deleteAnggota: RequestHandler = async (req, res) => {
  await anggotaService.delete(bacaIdAnggota(req.params.id));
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

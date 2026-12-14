/**
 * Pertemuan 13 — Controller Absensi menggunakan fungsi validasi terpusat dari src/validation/absensi.validation.ts.
 */

import type { Request, Response } from "express";
import type { RequestDivalidasi } from "../middleware/validation.middleware.ts";
import { absensiService } from "../service/absensi.service.ts";
import {
  validasiAbsensiBaru,
  validasiAbsensiUpdate,
  wajibIdValid,
} from "../validation/absensi.validation.ts";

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
  const payload = validasiAbsensiBaru(req.body);
  const data = await absensiService.create(payload);

  return res.status(201).json({
    success: true,
    message: "Data absensi berhasil ditambahkan",
    data,
  });
};

export const update = async (req: Request, res: Response) => {
  const id = wajibIdValid(req.params.id);
  const updateDTO = validasiAbsensiUpdate(req.body);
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

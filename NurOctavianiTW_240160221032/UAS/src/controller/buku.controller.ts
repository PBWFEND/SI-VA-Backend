import type { RequestHandler, Response } from "express";
import { bukuService } from "../service/buku.service.ts";
import {
  parsePositiveIntId,
  validasiDataBuku,
  validasiUpdateBuku,
} from "../validation/perpustakaan.validation.ts";
import type { RequestTervalidasi } from "../middleware/validation.middleware.ts";
import type { RequestDenganKonteks } from "../middleware/request-context.middleware.ts";

const reqId = (req: unknown): string => (req as RequestDenganKonteks).requestId ?? "-";

export const getAll: RequestHandler = async (req: RequestTervalidasi, res: Response) => {
  const data = await bukuService.findAll(req.filterBuku ?? {});
  return res.status(200).json({
    success: true,
    total: data.length,
    data,
    requestId: reqId(req),
  });
};

export const getById: RequestHandler = async (req, res) => {
  const id = parsePositiveIntId(req.params.id, "ID buku");
  const data = await bukuService.findById(id);
  return res.status(200).json({
    success: true,
    data,
    requestId: reqId(req),
  });
};

export const create: RequestHandler = async (req, res) => {
  const payload = validasiDataBuku(req.body);
  const result = await bukuService.create(payload);

  return res.status(201).json({
    success: true,
    message: "Data buku berhasil ditambahkan",
    data: result,
    requestId: reqId(req),
  });
};

export const update: RequestHandler = async (req, res) => {
  const id = parsePositiveIntId(req.params.id, "ID buku");
  const updatePayload = validasiUpdateBuku(req.body);
  const updated = await bukuService.update(id, updatePayload);

  return res.status(200).json({
    success: true,
    message: "Data buku berhasil diperbarui",
    data: updated,
    requestId: reqId(req),
  });
};

export const deleteBuku: RequestHandler = async (req, res) => {
  const id = parsePositiveIntId(req.params.id, "ID buku");
  await bukuService.delete(id);
  return res.status(204).send();
};

export const bukuController = {
  getAll,
  getById,
  create,
  update,
  delete: deleteBuku,
};

export default bukuController;

import type { RequestHandler } from "express";
import { bukuService } from "../service/buku.service.ts";
import type { RequestDivalidasi } from "../middleware/validation.middleware.ts";
import { bacaIdBuku, validasiCreateBuku, validasiUpdateBuku } from "../validation/buku.validation.ts";

export const getAll: RequestHandler = async (req, res) => {
  const filter = (req as RequestDivalidasi).queryTervalidasi ?? {};
  const data = await bukuService.findAll(filter);
  res.status(200).json({ success: true, total: data.length, data });
};

export const getById: RequestHandler = async (req, res) => {
  const data = await bukuService.findById(bacaIdBuku(req.params.id));
  res.status(200).json({ success: true, data });
};

export const create: RequestHandler = async (req, res) => {
  const result = await bukuService.create(validasiCreateBuku(req.body));
  res.status(201).json({ success: true, message: "Data buku berhasil ditambahkan", data: result });
};

export const update: RequestHandler = async (req, res) => {
  const id = bacaIdBuku(req.params.id);
  const updated = await bukuService.update(id, validasiUpdateBuku(req.body));
  res.status(200).json({ success: true, message: "Data buku berhasil diperbarui", data: updated });
};

export const deleteBuku: RequestHandler = async (req, res) => {
  await bukuService.delete(bacaIdBuku(req.params.id));
  res.status(204).send();
};

export { deleteBuku as delete };

export const bukuController = {
  getAll,
  getById,
  create,
  update,
  delete: deleteBuku,
};

export default bukuController;

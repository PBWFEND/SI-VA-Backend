import type { RequestHandler } from "express";
import { bukuService } from "../service/buku.service.ts";
import { bacaId, validasiDataBuku, validasiFilter } from "../validation/buku.validation.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

export const handlerDaftarBuku: RequestHandler = async (req, res) => {
  const filter = validasiFilter(req.query as Record<string, unknown>);
  const daftar = await bukuService.findAll(filter);
  res.status(200).json({
    success: true,
    message: "Daftar buku berhasil ditampilkan",
    data: daftar,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerDetailBuku: RequestHandler = async (req, res) => {
  const id = bacaId(req.params.id);
  const buku = await bukuService.findById(id);
  res.status(200).json({
    success: true,
    message: "Detail buku berhasil ditampilkan",
    data: buku,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerBuatBuku: RequestHandler = async (req, res) => {
  const data = validasiDataBuku(req.body);
  const buku = await bukuService.create(data);
  res.status(201).json({
    success: true,
    message: "Buku berhasil ditambahkan",
    data: buku,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerHapusBuku: RequestHandler = async (req, res) => {
  const id = bacaId(req.params.id);
  await bukuService.delete(id);
  res.status(204).send();
};

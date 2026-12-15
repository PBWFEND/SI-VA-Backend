import type { RequestHandler } from "express";
import { bukuService } from "../service/buku.service.ts";
import {
  bacaId,
  validasiBukuBaru,
  validasiBukuUpdate,
  validasiFilterBuku,
} from "../validation/perpustakaan.validation.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

export const handlerDaftarBuku: RequestHandler = async (req, res) => {
  const filter = validasiFilterBuku(req.query as Record<string, unknown>);
  const data = await bukuService.findAll(filter);
  res.status(200).json({
    success: true,
    message: "Daftar buku berhasil ditampilkan",
    data,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerDetailBuku: RequestHandler = async (req, res) => {
  const id = bacaId(req.params.id);
  const data = await bukuService.findById(id);
  res.status(200).json({
    success: true,
    message: "Detail buku berhasil ditampilkan",
    data,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerBuatBuku: RequestHandler = async (req, res) => {
  const input = validasiBukuBaru(req.body);
  const data = await bukuService.create(input);
  res.status(201).json({
    success: true,
    message: "Buku berhasil ditambahkan",
    data,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerUbahBuku: RequestHandler = async (req, res) => {
  const id = bacaId(req.params.id);
  const input = validasiBukuUpdate(req.body);
  const data = await bukuService.update(id, input);
  res.status(200).json({
    success: true,
    message: "Buku berhasil diperbarui",
    data,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerHapusBuku: RequestHandler = async (req, res) => {
  const id = bacaId(req.params.id);
  await bukuService.delete(id);
  res.status(204).send();
};

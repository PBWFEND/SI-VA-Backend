import type { RequestHandler } from "express";
import { anggotaService } from "../service/anggota.service.ts";
import { bacaId, validasiDataAnggota } from "../validation/buku.validation.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

export const handlerDaftarAnggota: RequestHandler = async (req, res) => {
  const daftar = await anggotaService.findAll();
  res.status(200).json({
    success: true,
    message: "Daftar anggota berhasil diambil",
    data: daftar,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerDetailAnggota: RequestHandler = async (req, res) => {
  const id = bacaId(req.params.id);
  const anggota = await anggotaService.findById(id);
  res.status(200).json({
    success: true,
    message: "Detail anggota berhasil diambil",
    data: anggota,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerBuatAnggota: RequestHandler = async (req, res) => {
  const data = validasiDataAnggota(req.body);
  const anggota = await anggotaService.create(data);
  res.status(201).json({
    success: true,
    message: "Anggota berhasil didaftarkan",
    data: anggota,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerHapusAnggota: RequestHandler = async (req, res) => {
  const id = bacaId(req.params.id);
  await anggotaService.delete(id);
  res.status(204).send();
};

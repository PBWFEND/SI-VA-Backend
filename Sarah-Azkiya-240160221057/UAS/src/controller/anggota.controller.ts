import type { RequestHandler } from "express";
import { anggotaService } from "../service/anggota.service.ts";
import { bacaId, validasiAnggotaBaru } from "../validation/perpustakaan.validation.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

export const handlerDaftarAnggota: RequestHandler = async (req, res) => {
  const data = await anggotaService.findAll();
  res.status(200).json({
    success: true,
    message: "Daftar anggota berhasil ditampilkan",
    data,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerDetailAnggota: RequestHandler = async (req, res) => {
  const id = bacaId(req.params.id);
  const data = await anggotaService.findById(id);
  res.status(200).json({
    success: true,
    message: "Detail anggota berhasil ditampilkan",
    data,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerBuatAnggota: RequestHandler = async (req, res) => {
  const input = validasiAnggotaBaru(req.body);
  const data = await anggotaService.create(input);
  res.status(201).json({
    success: true,
    message: "Anggota berhasil didaftarkan",
    data,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerHapusAnggota: RequestHandler = async (req, res) => {
  const id = bacaId(req.params.id);
  await anggotaService.delete(id);
  res.status(204).send();
};

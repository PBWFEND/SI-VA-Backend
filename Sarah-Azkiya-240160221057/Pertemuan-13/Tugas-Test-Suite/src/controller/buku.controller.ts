import type { RequestHandler } from "express";
import { bukuService } from "../service/buku.service.ts";
import { bacaId, validasiDataBuku, validasiFilter } from "../validation/buku.validation.ts";
import { validationError } from "../errors/app-error.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

export const handlerDaftarBuku: RequestHandler = async (req, res) => {
  const filter = validasiFilter(req.query as Record<string, unknown>);
  const daftar = await bukuService.findAll(filter);
  res.status(200).json({
    success: true,
    message: "Daftar buku berhasil diambil",
    data: daftar,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerDetailBuku: RequestHandler = async (req, res) => {
  const id = bacaId(req.params.id);
  const buku = await bukuService.findById(id);
  res.status(200).json({
    success: true,
    message: "Detail buku berhasil diambil",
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

export const handlerUbahBuku: RequestHandler = async (req, res) => {
  const id = bacaId(req.params.id);
  if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
    throw validationError(["Body harus berupa objek JSON"]);
  }
  const body = req.body as Record<string, unknown>;
  if (Object.keys(body).length === 0) {
    throw validationError(["Minimal satu field harus dikirim"]);
  }

  const updateData: Record<string, string | number> = {};
  if (body.judul !== undefined) {
    if (typeof body.judul !== "string" || body.judul.trim() === "" || body.judul.trim().length > 100) {
      throw validationError(["judul harus berupa teks 1-100 karakter"]);
    }
    updateData.judul = body.judul.trim();
  }
  if (body.penulis !== undefined) {
    if (typeof body.penulis !== "string" || body.penulis.trim() === "" || body.penulis.trim().length > 80) {
      throw validationError(["penulis harus berupa teks 1-80 karakter"]);
    }
    updateData.penulis = body.penulis.trim();
  }
  if (body.stok !== undefined) {
    if (typeof body.stok !== "number" || !Number.isSafeInteger(body.stok) || body.stok < 0) {
      throw validationError(["stok harus berupa bilangan bulat non-negatif"]);
    }
    updateData.stok = body.stok;
  }

  const updated = await bukuService.update(id, updateData);
  res.status(200).json({
    success: true,
    message: "Buku berhasil diperbarui",
    data: updated,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerHapusBuku: RequestHandler = async (req, res) => {
  const id = bacaId(req.params.id);
  await bukuService.delete(id);
  res.status(204).send();
};

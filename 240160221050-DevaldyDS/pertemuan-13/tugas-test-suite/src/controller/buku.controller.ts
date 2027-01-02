import type { RequestHandler } from "express";
import {
  getAllBuku,
  getBukuById,
  createBuku,
  updateBuku,
  deleteBuku,
} from "../service/buku.service.js";
import {
  validasiFilterBuku,
  validasiIdBuku,
} from "../validation/buku.validation.js";

export const getBuku: RequestHandler = async (req, res) => {
  const { minStok } = validasiFilterBuku(req.query);
  const data = await getAllBuku(minStok);

  res.status(200).json({
    success: true,
    message: "Berhasil mengambil daftar buku",
    data,
    requestId: req.requestId ?? "-",
  });
};

export const getBukuDetail: RequestHandler = async (req, res) => {
  const id = validasiIdBuku(req.params.id);
  const data = await getBukuById(id);

  res.status(200).json({
    success: true,
    message: "Berhasil mengambil detail buku",
    data,
    requestId: req.requestId ?? "-",
  });
};

export const tambahBuku: RequestHandler = async (req, res) => {
  const { judul, penulis, tahun, stok } = req.body as {
    judul: string;
    penulis: string;
    tahun: number;
    stok?: number;
  };

  const data = await createBuku({ judul, penulis, tahun, stok });

  res.status(201).json({
    success: true,
    message: "Buku berhasil ditambahkan",
    data,
    requestId: req.requestId ?? "-",
  });
};

export const ubahBuku: RequestHandler = async (req, res) => {
  const id = validasiIdBuku(req.params.id);
  const { judul, penulis, tahun, stok } = req.body as {
    judul?: string;
    penulis?: string;
    tahun?: number;
    stok?: number;
  };

  const payload = {
    ...(judul !== undefined ? { judul } : {}),
    ...(penulis !== undefined ? { penulis } : {}),
    ...(tahun !== undefined ? { tahun } : {}),
    ...(stok !== undefined ? { stok } : {}),
  };

  const data = await updateBuku(id, payload);

  res.status(200).json({
    success: true,
    message: "Buku berhasil diperbarui",
    data,
    requestId: req.requestId ?? "-",
  });
};

export const hapusBuku: RequestHandler = async (req, res) => {
  const id = validasiIdBuku(req.params.id);
  await deleteBuku(id);
  res.status(204).send();
};

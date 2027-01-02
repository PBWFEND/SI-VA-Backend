import type { RequestHandler } from "express";
import {
  getAllBuku,
  getBukuById,
  createBuku,
  updateBuku,
  deleteBuku,
} from "../service/buku.service.js";

export const getBuku: RequestHandler = async (req, res) => {
  const minStok =
    req.query.minStok !== undefined ? Number(req.query.minStok) : undefined;
  const data = await getAllBuku(minStok);

  res.status(200).json({
    success: true,
    message: "Berhasil mengambil daftar buku",
    data,
  });
};

export const getBukuDetail: RequestHandler = async (req, res) => {
  const data = await getBukuById(Number(req.params.id));

  res.status(200).json({
    success: true,
    message: "Berhasil mengambil detail buku",
    data,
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
  });
};

export const ubahBuku: RequestHandler = async (req, res) => {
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

  const data = await updateBuku(Number(req.params.id), payload);

  res.status(200).json({
    success: true,
    message: "Buku berhasil diperbarui",
    data,
  });
};

export const hapusBuku: RequestHandler = async (req, res) => {
  await deleteBuku(Number(req.params.id));
  res.status(204).send();
};


import type { Request, Response } from "express";
import {
  getAllBuku,
  getBukuById,
  tambahBuku
} from "../services/buku.service.ts";

export function tampilkanBuku(req: Request, res: Response) {
  const { minStok, judul } = req.query;

  if (
    minStok !== undefined &&
    (typeof minStok !== "string" || !/^\d+$/.test(minStok))
  ) {
    return res.status(400).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: "minStok harus berupa angka",
      details: { field: "minStok" },
      requestId: res.locals.requestId
    });
  }

  if (Array.isArray(judul) || (judul !== undefined && typeof judul !== "string")) {
    return res.status(400).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Format judul tidak valid",
      details: { field: "judul" },
      requestId: res.locals.requestId
    });
  }

  let data = getAllBuku();

  if (minStok !== undefined) {
    data = data.filter((buku) => buku.stok >= Number(minStok));
  }

  if (judul !== undefined) {
    data = data.filter((buku) =>
      buku.judul.toLowerCase().includes(judul.toLowerCase())
    );
  }

  return res.status(200).json({
    success: true,
    message: "Data buku berhasil ditampilkan",
    data
  });
}

export function detailBuku(req: Request, res: Response) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: "ID buku harus berupa angka positif",
      details: { field: "id" },
      requestId: res.locals.requestId
    });
  }

  const buku = getBukuById(id);

  if (!buku) {
    return res.status(404).json({
      success: false,
      code: "NOT_FOUND",
      message: "Buku tidak ditemukan",
      details: { id },
      requestId: res.locals.requestId
    });
  }

  return res.status(200).json({
    success: true,
    data: buku
  });
}

export function buatBuku(req: Request, res: Response) {
  const { judul, penulis, tahun, stok } = req.body;

  if (
    typeof judul !== "string" || judul.trim() === "" ||
    typeof penulis !== "string" || penulis.trim() === "" ||
    !Number.isInteger(tahun) || tahun <= 0 ||
    !Number.isInteger(stok) || stok < 0
  ) {
    return res.status(400).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Data buku tidak valid",
      details: { field: "body" },
      requestId: res.locals.requestId
    });
  }

  const buku = tambahBuku({
    judul: judul.trim(),
    penulis: penulis.trim(),
    tahun,
    stok
  });

  return res.status(201).json({
    success: true,
    message: "Buku berhasil ditambahkan",
    data: buku
  });
}

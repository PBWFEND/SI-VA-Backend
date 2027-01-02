import type { Request, Response, NextFunction } from "express";

// Validasi data buku
export const validasiBuku = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { judul, penulis, tahun, stok } = req.body;

  if (
    typeof judul !== "string" ||
    judul.trim().length < 3 ||
    judul.trim().length > 100
  ) {
    return res.status(400).json({
      pesan: "Judul harus berupa teks dengan panjang 3 sampai 100 karakter.",
    });
  }

  if (
    typeof penulis !== "string" ||
    penulis.trim().length < 2 ||
    penulis.trim().length > 100
  ) {
    return res.status(400).json({
      pesan: "Nama penulis harus berupa teks dengan panjang 2 sampai 100 karakter.",
    });
  }

  if (
    !Number.isInteger(tahun) ||
    tahun < 1 ||
    tahun > new Date().getFullYear()
  ) {
    return res.status(400).json({
      pesan: "Tahun harus berupa bilangan bulat yang valid.",
    });
  }

  if (
    !Number.isInteger(stok) ||
    stok < 0 ||
    stok > 2147483647
  ) {
    return res.status(400).json({
      pesan: "Stok harus berupa bilangan bulat antara 0 sampai 2147483647.",
    });
  }

  next();
};
// Validasi ID buku dari URL
export const validasiIdBuku = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const id = req.params.id;

  if (typeof id !== "string" || !/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      pesan: "ID buku harus berupa angka positif.",
    });
  }

  next();
};
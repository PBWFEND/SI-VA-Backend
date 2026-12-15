import type { RequestHandler } from "express";
import { peminjamanService } from "../service/peminjaman.service.ts";
import { bacaId, validasiPeminjaman } from "../validation/perpustakaan.validation.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

export const handlerDaftarPeminjaman: RequestHandler = async (req, res) => {
  const data = await peminjamanService.findAll(req.user!);
  res.status(200).json({
    success: true,
    message: "Daftar transaksi peminjaman berhasil ditampilkan",
    data,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerPinjamBuku: RequestHandler = async (req, res) => {
  const input = validasiPeminjaman(req.body);
  const data = await peminjamanService.pinjam(req.user!.sub, input);
  res.status(201).json({
    success: true,
    message: "Transaksi peminjaman buku berhasil dicatat",
    data,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerKembalikanBuku: RequestHandler = async (req, res) => {
  const id = bacaId(req.params.id);
  const data = await peminjamanService.kembalikan(id);
  res.status(200).json({
    success: true,
    message: "Pengembalian buku berhasil diproses",
    data,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

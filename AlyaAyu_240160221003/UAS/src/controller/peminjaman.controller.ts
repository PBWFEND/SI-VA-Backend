import type { RequestHandler } from "express";
import { unauthorizedError } from "../errors/app-error.ts";
import type { RequestTerautentikasi } from "../middleware/auth.middleware.ts";
import {
  createPeminjaman as serviceCreatePeminjaman,
  findAllPeminjaman,
  findAllPengembalian,
  findPeminjamanById,
  prosesPengembalian,
} from "../service/peminjaman.service.ts";
import {
  bacaIdPeminjaman,
  validasiCreatePeminjaman,
  validasiPengembalian,
  validasiQueryPeminjaman,
} from "../validation/peminjaman.validation.ts";

const ambilKlaimWajib = (request: Parameters<RequestHandler>[0]) => {
  const klaim = (request as RequestTerautentikasi).klaim;
  if (!klaim) {
    throw unauthorizedError("Token tidak ditemukan");
  }
  return klaim;
};

export const getAllPeminjaman: RequestHandler = async (request, response) => {
  const klaim = ambilKlaimWajib(request);
  const filter = validasiQueryPeminjaman(request.query as Record<string, unknown>);
  const data = await findAllPeminjaman(klaim, filter);
  response.status(200).json({ success: true, total: data.length, data });
};

export const getPeminjamanById: RequestHandler = async (request, response) => {
  const klaim = ambilKlaimWajib(request);
  const id = bacaIdPeminjaman(request.params.id);
  const data = await findPeminjamanById(id, klaim);
  response.status(200).json({ success: true, data });
};

export const createPeminjaman: RequestHandler = async (request, response) => {
  const klaim = ambilKlaimWajib(request);
  const payload = validasiCreatePeminjaman(request.body);
  const data = await serviceCreatePeminjaman(payload, klaim.sub);
  response.status(201).json({
    success: true,
    message: "Transaksi peminjaman berhasil dibuat",
    data,
  });
};

export const createPengembalian: RequestHandler = async (request, response) => {
  const klaim = ambilKlaimWajib(request);
  const peminjamanId = bacaIdPeminjaman(request.params.id);
  const payload = validasiPengembalian(request.body);
  const data = await prosesPengembalian(peminjamanId, payload, klaim.sub);
  response.status(201).json({
    success: true,
    message: "Pengembalian buku berhasil diproses",
    data,
  });
};

export const getAllPengembalian: RequestHandler = async (request, response) => {
  const klaim = ambilKlaimWajib(request);
  const data = await findAllPengembalian(klaim);
  response.status(200).json({ success: true, total: data.length, data });
};

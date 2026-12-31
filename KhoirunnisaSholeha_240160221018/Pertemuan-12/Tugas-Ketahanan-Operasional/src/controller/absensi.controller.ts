import type { RequestHandler } from "express";
import type { RequestTerautentikasi } from "../middleware/auth.middleware.ts";
import * as absensiService from "../service/absensi.service.ts";
import {
  validasiCreateAbsensi,
  validasiFilterAbsensi,
  validasiIdAbsensi,
  validasiUpdateAbsensi,
} from "../validation/absensi.validation.ts";
import { validasiIdAnggota } from "../validation/anggota.validation.ts";

export const handlerGetAllAbsensi: RequestHandler = async (request, response) => {
  const filter = validasiFilterAbsensi(request.query as Record<string, unknown>);
  const { items, meta } = await absensiService.findAllAbsensi(filter);
  const requestId = (request as RequestTerautentikasi).requestId ?? "-";

  response.status(200).json({
    success: true,
    message: "Daftar absensi berhasil ditampilkan",
    data: items,
    meta,
    requestId,
  });
};

export const handlerGetRekapAbsensi: RequestHandler = async (request, response) => {
  const rawAnggota = request.query.id_anggota;
  const idAnggota = rawAnggota !== undefined ? validasiIdAnggota(rawAnggota) : undefined;
  const data = await absensiService.getRekapAbsensi(idAnggota);
  const requestId = (request as RequestTerautentikasi).requestId ?? "-";

  response.status(200).json({
    success: true,
    message: "Rekap statistik absensi berhasil ditampilkan",
    data,
    requestId,
  });
};

export const handlerGetAbsensiById: RequestHandler = async (request, response) => {
  const id = validasiIdAbsensi(request.params.id);
  const data = await absensiService.findAbsensiById(id);
  const requestId = (request as RequestTerautentikasi).requestId ?? "-";

  response.status(200).json({
    success: true,
    message: "Detail absensi berhasil ditampilkan",
    data,
    requestId,
  });
};

export const handlerCreateAbsensi: RequestHandler = async (request, response) => {
  const req = request as RequestTerautentikasi;
  const input = validasiCreateAbsensi(request.body);
  const data = await absensiService.createAbsensi(input, req.klaim?.sub);

  response.status(201).json({
    success: true,
    message: "Data absensi berhasil ditambahkan",
    data,
    requestId: req.requestId ?? "-",
  });
};

export const handlerUpdateAbsensi: RequestHandler = async (request, response) => {
  const id = validasiIdAbsensi(request.params.id);
  const input = validasiUpdateAbsensi(request.body);
  const data = await absensiService.updateAbsensi(id, input);
  const requestId = (request as RequestTerautentikasi).requestId ?? "-";

  response.status(200).json({
    success: true,
    message: "Data absensi berhasil diperbarui",
    data,
    requestId,
  });
};

export const handlerDeleteAbsensi: RequestHandler = async (request, response) => {
  const id = validasiIdAbsensi(request.params.id);
  await absensiService.deleteAbsensi(id);
  response.status(204).end();
};

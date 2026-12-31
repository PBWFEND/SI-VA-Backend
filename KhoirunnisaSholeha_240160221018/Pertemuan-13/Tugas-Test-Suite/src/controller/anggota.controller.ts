import type { RequestHandler } from "express";
import type { RequestTerautentikasi } from "../middleware/auth.middleware.ts";
import * as anggotaService from "../service/anggota.service.ts";
import {
  validasiCreateAnggota,
  validasiFilterAnggota,
  validasiIdAnggota,
  validasiUpdateAnggota,
} from "../validation/anggota.validation.ts";

export const handlerGetAllAnggota: RequestHandler = async (request, response) => {
  const filter = validasiFilterAnggota(request.query as Record<string, unknown>);
  const { items, meta } = await anggotaService.findAllAnggota(filter);
  const requestId = (request as RequestTerautentikasi).requestId ?? "-";

  response.status(200).json({
    success: true,
    message: "Daftar anggota berhasil ditampilkan",
    data: items,
    meta,
    requestId,
  });
};

export const handlerGetAnggotaById: RequestHandler = async (request, response) => {
  const id = validasiIdAnggota(request.params.id);
  const data = await anggotaService.findAnggotaById(id);
  const requestId = (request as RequestTerautentikasi).requestId ?? "-";

  response.status(200).json({
    success: true,
    message: "Detail anggota berhasil ditampilkan",
    data,
    requestId,
  });
};

export const handlerCreateAnggota: RequestHandler = async (request, response) => {
  const input = validasiCreateAnggota(request.body);
  const data = await anggotaService.createAnggota(input);
  const requestId = (request as RequestTerautentikasi).requestId ?? "-";

  response.status(201).json({
    success: true,
    message: "Anggota berhasil ditambahkan",
    data,
    requestId,
  });
};

export const handlerUpdateAnggota: RequestHandler = async (request, response) => {
  const id = validasiIdAnggota(request.params.id);
  const input = validasiUpdateAnggota(request.body);
  const data = await anggotaService.updateAnggota(id, input);
  const requestId = (request as RequestTerautentikasi).requestId ?? "-";

  response.status(200).json({
    success: true,
    message: "Data anggota berhasil diperbarui",
    data,
    requestId,
  });
};

export const handlerDeleteAnggota: RequestHandler = async (request, response) => {
  const id = validasiIdAnggota(request.params.id);
  await anggotaService.deleteAnggota(id);
  response.status(204).end();
};

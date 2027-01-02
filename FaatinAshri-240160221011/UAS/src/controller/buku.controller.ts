/**
 * Controller resource buku.
 */

import type { Request, RequestHandler } from "express";
import { validationError } from "../errors/app-error.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";
import { ambilBuku, buatBuku, daftarBuku, hapusBuku, perbaruiBuku } from "../service/buku.service.ts";
import { validasiDataBuku, validasiDataBukuUpdate, validasiFilterBuku } from "../validation/buku.validation.ts";

const idRequest = (request: Request): string => (request as RequestBerId).requestId ?? "-";

const bacaId = (idMentah: Request["params"][string]): number => {
  const nilai = typeof idMentah === "string" && /^\d+$/.test(idMentah) ? Number(idMentah) : NaN;
  if (!Number.isSafeInteger(nilai) || nilai <= 0) {
    throw validationError(["Parameter id harus berupa bilangan bulat positif"]);
  }
  return nilai;
};

export const handlerDaftarBuku: RequestHandler = (request, response) => {
  const filter = validasiFilterBuku(request.query as Record<string, unknown>);
  const data = daftarBuku(filter);
  response.status(200).json({
    success: true,
    message: "Daftar buku",
    data,
    requestId: idRequest(request),
  });
};

export const handlerDetailBuku: RequestHandler = (request, response) => {
  const id = bacaId(request.params.id);
  const data = ambilBuku(id);
  response.status(200).json({
    success: true,
    message: "Detail buku",
    data,
    requestId: idRequest(request),
  });
};

export const handlerBuatBuku: RequestHandler = (request, response) => {
  const data = validasiDataBuku(request.body);
  const buku = buatBuku(data);
  response.status(201).json({
    success: true,
    message: "Buku berhasil dibuat",
    data: buku,
    requestId: idRequest(request),
  });
};

export const handlerPerbaruiBuku: RequestHandler = (request, response) => {
  const id = bacaId(request.params.id);
  const data = validasiDataBukuUpdate(request.body);
  const buku = perbaruiBuku(id, data);
  response.status(200).json({
    success: true,
    message: "Buku berhasil diperbarui",
    data: buku,
    requestId: idRequest(request),
  });
};

export const handlerHapusBuku: RequestHandler = (request, response) => {
  const id = bacaId(request.params.id);
  hapusBuku(id);
  response.status(200).json({
    success: true,
    message: "Buku berhasil dihapus",
    requestId: idRequest(request),
  });
};

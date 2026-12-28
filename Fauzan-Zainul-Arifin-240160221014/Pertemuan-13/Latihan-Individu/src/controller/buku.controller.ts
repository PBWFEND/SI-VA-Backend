import type { RequestHandler } from "express";
import { validationError } from "../errors/app-error.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";
import { ambilBuku, buatBuku, daftarBuku, hapusBuku } from "../service/buku.service.ts";
import { validasiDataBuku, validasiFilter } from "../validation/buku.validation.ts";

const parseId = (raw: string | string[]): number => {
  const teks = typeof raw === "string" ? raw : "";
  if (!/^\d+$/.test(teks) || Number(teks) <= 0) {
    throw validationError(["id harus berupa bilangan bulat positif"]);
  }
  return Number(teks);
};

export const getDaftar: RequestHandler = (req, res) => {
  const filter = validasiFilter(req.query as Record<string, unknown>);
  const data = daftarBuku(filter);
  res.status(200).json({
    success: true,
    data,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const getDetail: RequestHandler = (req, res) => {
  const id = parseId(req.params.id);
  const data = ambilBuku(id);
  res.status(200).json({
    success: true,
    data,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const postBuat: RequestHandler = (req, res) => {
  const input = validasiDataBuku(req.body);
  const data = buatBuku(input);
  res.status(201).json({
    success: true,
    message: "Buku dibuat",
    data,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const deleteHapus: RequestHandler = (req, res) => {
  const id = parseId(req.params.id);
  hapusBuku(id);
  res.status(204).send();
};

import type { RequestHandler } from "express";
import {
  ambilBukuById,
  ambilSemuaBuku,
  hapusBukuById,
  tambahBukuBaru,
} from "../service/buku.service.js";
import {
  validasiDataBuku,
  validasiFilter,
  validasiId,
} from "../validation/buku.validation.js";

export const getBuku: RequestHandler = (req, res) => {
  const filter = validasiFilter(req.query);
  const data = ambilSemuaBuku(filter);

  res.status(200).json({
    success: true,
    message: "Berhasil mengambil daftar buku",
    data,
    requestId: req.requestId ?? "-",
  });
};

export const getBukuDetail: RequestHandler = (req, res) => {
  const id = validasiId(req.params.id);
  const data = ambilBukuById(id);

  res.status(200).json({
    success: true,
    message: "Berhasil mengambil detail buku",
    data,
    requestId: req.requestId ?? "-",
  });
};

export const postBuku: RequestHandler = (req, res) => {
  const bersih = validasiDataBuku(req.body);
  const data = tambahBukuBaru(bersih);

  res.status(201).json({
    success: true,
    message: "Buku berhasil ditambahkan",
    data,
    requestId: req.requestId ?? "-",
  });
};

export const deleteBuku: RequestHandler = (req, res) => {
  const id = validasiId(req.params.id);
  hapusBukuById(id);
  res.status(204).send();
};

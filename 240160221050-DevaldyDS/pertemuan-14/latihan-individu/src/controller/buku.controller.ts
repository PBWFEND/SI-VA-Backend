import type { NextFunction, Request, Response } from "express";
import * as bukuService from "../service/buku.service.js";
import {
  parseIdBuku,
  validasiBukuBaru,
  validasiBukuUpdate,
} from "../validation/buku.validation.js";

export const getDaftarBuku = (req: Request, res: Response): void => {
  res.status(200).json({
    success: true,
    message: "Berhasil mengambil daftar buku",
    data: bukuService.daftarBuku(),
    requestId: req.requestId ?? "-",
  });
};

export const getDetailBuku = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  try {
    const id = parseIdBuku(String(req.params.id));
    const data = bukuService.detailBuku(id);
    res.status(200).json({
      success: true,
      message: "Berhasil mengambil detail buku",
      data,
      requestId: req.requestId ?? "-",
    });
  } catch (err) {
    next(err);
  }
};

export const postBuku = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  try {
    const input = validasiBukuBaru(req.body);
    const data = bukuService.buatBuku(input);
    res.status(201).json({
      success: true,
      message: "Buku berhasil ditambahkan",
      data,
      requestId: req.requestId ?? "-",
    });
  } catch (err) {
    next(err);
  }
};

export const patchBuku = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  try {
    const id = parseIdBuku(String(req.params.id));
    const input = validasiBukuUpdate(req.body);
    const data = bukuService.updateBuku(id, input);
    res.status(200).json({
      success: true,
      message: "Buku berhasil diperbarui",
      data,
      requestId: req.requestId ?? "-",
    });
  } catch (err) {
    next(err);
  }
};

export const deleteBuku = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  try {
    const id = parseIdBuku(String(req.params.id));
    bukuService.hapusBuku(id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

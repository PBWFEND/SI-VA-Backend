import type { Request, Response } from "express";
import { validationError } from "../errors/app-error.ts";
import { mahasiswaService } from "../service/mahasiswa.service.ts";

const parsePositiveId = (rawId: string | string[]): number => {
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw validationError({ id: rawId }, "ID harus berupa integer positif valid");
  }
  return id;
};

export const getAll = async (req: Request, res: Response) => {
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const data = await mahasiswaService.findAll(search);
  return res.status(200).json({
    success: true,
    message: "Data mahasiswa berhasil diambil",
    total: data.length,
    data,
  });
};

export const getById = async (req: Request, res: Response) => {
  const id = parsePositiveId(req.params.id);
  const data = await mahasiswaService.findById(id);
  return res.status(200).json({
    success: true,
    message: "Data mahasiswa ditemukan",
    data,
  });
};

export const create = async (req: Request, res: Response) => {
  const data = await mahasiswaService.create(req.body);
  return res.status(201).json({
    success: true,
    message: "Mahasiswa berhasil ditambahkan",
    data,
  });
};

export const update = async (req: Request, res: Response) => {
  const id = parsePositiveId(req.params.id);
  const data = await mahasiswaService.update(id, req.body);
  return res.status(200).json({
    success: true,
    message: "Mahasiswa berhasil diperbarui",
    data,
  });
};

export const remove = async (req: Request, res: Response) => {
  const id = parsePositiveId(req.params.id);
  const data = await mahasiswaService.deleteById(id);
  return res.status(200).json({
    success: true,
    message: "Mahasiswa berhasil dihapus",
    data,
  });
};

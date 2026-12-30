import type { Request, Response, NextFunction } from "express";
import {
  validateCreateMahasiswa,
  validateMahasiswaFilter,
  validateUpdateMahasiswa,
} from "../validation/schemas.ts";
import * as mahasiswaService from "../services/mahasiswa.service.ts";
import { validationError } from "../errors/app-error.ts";

export const getAll = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = validateMahasiswaFilter(req.query as Record<string, unknown>);
    if (parsed.details.length > 0 || !parsed.data) {
      next(validationError("Parameter query tidak valid", parsed.details));
      return;
    }
    const data = await mahasiswaService.findAll(parsed.data);
    res.status(200).json({ success: true, total: data.length, data });
  } catch (err) {
    next(err);
  }
};

export const getByNim = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const nim = typeof req.params.nim === "string" ? req.params.nim.trim() : "";
    if (!nim) {
      next(validationError("Parameter NIM wajib diisi"));
      return;
    }
    const data = await mahasiswaService.findByNim(nim);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = validateCreateMahasiswa(req.body);
    if (parsed.details.length > 0 || !parsed.data) {
      next(validationError("Validasi data mahasiswa gagal", parsed.details));
      return;
    }
    const data = await mahasiswaService.create(parsed.data);
    res.status(201).json({ success: true, message: "Mahasiswa berhasil ditambahkan", data });
  } catch (err) {
    next(err);
  }
};

export const update = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const nim = typeof req.params.nim === "string" ? req.params.nim.trim() : "";
    if (!nim) {
      next(validationError("Parameter NIM wajib diisi"));
      return;
    }
    const parsed = validateUpdateMahasiswa(req.body);
    if (parsed.details.length > 0 || !parsed.data) {
      next(validationError("Validasi pembaruan mahasiswa gagal", parsed.details));
      return;
    }
    const data = await mahasiswaService.update(nim, parsed.data);
    res.status(200).json({ success: true, message: "Data mahasiswa berhasil diperbarui", data });
  } catch (err) {
    next(err);
  }
};

export const remove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const nim = typeof req.params.nim === "string" ? req.params.nim.trim() : "";
    if (!nim) {
      next(validationError("Parameter NIM wajib diisi"));
      return;
    }
    await mahasiswaService.remove(nim);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

import type { Request, Response, NextFunction } from "express";
import {
  daftarBuku,
  cariBuku,
  tambahBuku,
  ubahBuku,
  hapusBuku,
} from "../service/buku.service.ts";
import {
  validasiBuku,
  validasiFilter,
  validasiPerubahanBuku,
} from "../validation/buku.validation.ts";
import { validationError } from "../errors/app-error.ts";

const ambilId = (nilai: string | string[]): number => {
  if (typeof nilai !== "string") {
    throw validationError("ID buku harus berupa angka positif");
  }

  const id = Number(nilai);

  if (!Number.isInteger(id) || id < 1) {
    throw validationError("ID buku harus berupa angka positif");
  }

  return id;
};

export const ambilDaftarBuku = async (
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const filter = validasiFilter(
      request.query as Record<string, unknown>,
    );

    response.json({
      success: true,
      data: await daftarBuku(filter),
    });
  } catch (error) {
    next(error);
  }
};

export const ambilDetailBuku = async (
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = ambilId(request.params.id!);

    response.json({
      success: true,
      data: await cariBuku(id),
    });
  } catch (error) {
    next(error);
  }
};

export const buatBuku = async (
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const data = validasiBuku(request.body);

    response.status(201).json({
      success: true,
      data: await tambahBuku(data),
    });
  } catch (error) {
    next(error);
  }
};

export const perbaruiBuku = async (
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = ambilId(request.params.id!);
    const data = validasiPerubahanBuku(request.body);

    response.json({
      success: true,
      data: await ubahBuku(id, data),
    });
  } catch (error) {
    next(error);
  }
};

export const hapusDataBuku = async (
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = ambilId(request.params.id!);

    await hapusBuku(id);

    response.json({
      success: true,
      message: "Buku berhasil dihapus",
    });
  } catch (error) {
    next(error);
  }
};

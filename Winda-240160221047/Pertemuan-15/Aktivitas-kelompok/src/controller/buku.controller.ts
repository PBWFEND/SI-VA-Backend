import type { Request, Response, NextFunction } from "express";
import {
  daftarBuku,
  cariBuku,
  tambahBuku,
} from "../service/buku.service.ts";
import {
  validasiBuku,
  validasiFilter,
} from "../validation/buku.validation.ts";
import { validationError } from "../errors/app-error.ts";

export const ambilDaftarBuku = (
  request: Request,
  response: Response,
  next: NextFunction,
): void => {
  try {
    const filter = validasiFilter(
      request.query as Record<string, unknown>,
    );

    response.json({
      success: true,
      data: daftarBuku(filter),
    });
  } catch (error) {
    next(error);
  }
};

export const ambilDetailBuku = (
  request: Request,
  response: Response,
  next: NextFunction,
): void => {
  try {
    const id = Number(request.params.id);

    if (!Number.isInteger(id) || id < 1) {
      throw validationError("ID buku harus berupa angka positif");
    }

    response.json({
      success: true,
      data: cariBuku(id),
    });
  } catch (error) {
    next(error);
  }
};

export const buatBuku = (
  request: Request,
  response: Response,
  next: NextFunction,
): void => {
  try {
    const data = validasiBuku(request.body);

    response.status(201).json({
      success: true,
      data: tambahBuku(data),
    });
  } catch (error) {
    next(error);
  }
};
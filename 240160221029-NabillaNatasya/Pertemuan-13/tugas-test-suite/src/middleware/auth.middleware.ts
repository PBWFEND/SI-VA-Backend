/**
 * Pertemuan 12 — Middleware authentication & authorization terintegrasi AppError.
 */

import type { NextFunction, Request } from "express";
import { forbiddenError, unauthorizedError } from "../errors/app-error.ts";
import { verifikasiToken } from "../service/token.service.ts";

export type RequestTerautentikasi = Request & {
  klaim?: { sub: number; role: string };
};

export const autentikasiWajib = (
  request: RequestTerautentikasi,
  _response: unknown,
  next: NextFunction
) => {
  const header = request.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    return next(unauthorizedError("Token tidak ditemukan"));
  }

  const token = header.slice("Bearer ".length).trim();
  const klaim = verifikasiToken(token);
  if (!klaim) {
    return next(unauthorizedError("Token tidak valid atau kedaluwarsa"));
  }

  request.klaim = klaim;
  next();
};

export const periksaRole =
  (...roleDiizinkan: string[]) =>
  (request: RequestTerautentikasi, _response: unknown, next: NextFunction) => {
    const role = request.klaim?.role;
    if (!role || !roleDiizinkan.includes(role)) {
      return next(forbiddenError("Anda tidak memiliki izin untuk mengakses endpoint ini"));
    }
    next();
  };

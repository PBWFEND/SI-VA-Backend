import type { Request, Response, NextFunction } from "express";
import { verifikasiAccessToken, type KlaimJwt, type RolePengguna } from "../service/token.service.ts";
import { forbiddenError, unauthorizedError } from "../errors/app-error.ts";

export interface RequestTerautentikasi extends Request {
  klaim?: KlaimJwt;
  requestId?: string;
}

export const autentikasiWajib = (
  req: RequestTerautentikasi,
  _res: Response,
  next: NextFunction
) => {
  const header = req.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    return next(unauthorizedError("Token tidak ditemukan"));
  }

  const token = header.slice("Bearer ".length).trim();
  if (token === "") {
    return next(unauthorizedError("Token tidak ditemukan"));
  }

  const klaim = verifikasiAccessToken(token);
  if (!klaim) {
    return next(unauthorizedError("Token tidak valid atau kedaluwarsa"));
  }

  req.klaim = klaim;
  next();
};

export const periksaRole =
  (...roleDiizinkan: RolePengguna[]) =>
  (req: RequestTerautentikasi, _res: Response, next: NextFunction) => {
    const role = req.klaim?.role;
    if (!role || !roleDiizinkan.includes(role)) {
      return next(forbiddenError("Anda tidak memiliki izin untuk endpoint ini"));
    }
    next();
  };

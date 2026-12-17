import type { Request, Response, NextFunction } from "express";
import { verifikasiAccessToken, type KlaimJwt, type RolePengguna } from "../service/token.service.ts";

export interface RequestTerautentikasi extends Request {
  klaim?: KlaimJwt;
}

/**
 * Middleware wajib untuk memastikan request membawa Bearer JWT yang valid.
 */
export const autentikasiWajib = (
  req: RequestTerautentikasi,
  res: Response,
  next: NextFunction
) => {
  const header = req.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Token tidak ditemukan",
    });
  }

  const token = header.slice("Bearer ".length).trim();
  if (token === "") {
    return res.status(401).json({
      success: false,
      message: "Token tidak ditemukan",
    });
  }

  const klaim = verifikasiAccessToken(token);
  if (!klaim) {
    return res.status(401).json({
      success: false,
      message: "Token tidak valid atau kedaluwarsa",
    });
  }

  req.klaim = klaim;
  next();
};

/**
 * Middleware factory untuk membatasi akses berdasarkan daftar role yang diizinkan.
 */
export const periksaRole =
  (...roleDiizinkan: RolePengguna[]) =>
  (req: RequestTerautentikasi, res: Response, next: NextFunction) => {
    const role = req.klaim?.role;
    if (!role || !roleDiizinkan.includes(role)) {
      return res.status(403).json({
        success: false,
        message: "Anda tidak memiliki izin untuk endpoint ini",
      });
    }
    next();
  };

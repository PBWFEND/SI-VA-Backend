/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import type { NextFunction, Request, Response } from "express";
import { verifikasiToken, type PayloadToken } from "../service/token.service.ts";

export interface RequestDenganUser extends Request {
  pengguna?: PayloadToken;
}

export const autentikasiWajib = (req: RequestDenganUser, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "Token Bearer wajib dikirim" });
  }
  try {
    req.pengguna = verifikasiToken(header.slice(7));
    return next();
  } catch {
    return res.status(401).json({ success: false, message: "Token tidak valid atau kedaluwarsa" });
  }
};

export const periksaRole = (...roleDiizinkan: Array<PayloadToken["role"]>) =>
  (req: RequestDenganUser, res: Response, next: NextFunction) => {
    if (!req.pengguna || !roleDiizinkan.includes(req.pengguna.role)) {
      return res.status(403).json({ success: false, message: "Akses ditolak untuk peran Anda" });
    }
    return next();
  };

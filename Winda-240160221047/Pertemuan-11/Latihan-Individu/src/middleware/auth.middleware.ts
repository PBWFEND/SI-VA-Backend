import type { Request, Response, NextFunction } from "express";
import { verifikasiToken } from "../utils/jwt.ts";

export interface RequestDenganPengguna extends Request {
  pengguna?: {
    id: number;
    role: string;
  };
}

export const autentikasiWajib = (
  req: RequestDenganPengguna,
  res: Response,
  next: NextFunction
) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({
        pesan: "Access token wajib disertakan",
      });
    }

    const token = header.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        pesan: "Token tidak tersedia",
      });
    }

    const payload = verifikasiToken(token);

    req.pengguna = {
      id: payload.sub,
      role: payload.role,
    };

    next();
  } catch {
    return res.status(401).json({
      pesan: "Token tidak valid atau sudah kedaluwarsa",
    });
  }
};

export const periksaRole = (...roleDiizinkan: string[]) => {
  return (
    req: RequestDenganPengguna,
    res: Response,
    next: NextFunction
  ) => {
    if (!req.pengguna) {
      return res.status(401).json({
        pesan: "Silakan login terlebih dahulu",
      });
    }

    if (!roleDiizinkan.includes(req.pengguna.role)) {
      return res.status(403).json({
        pesan: "Kamu tidak memiliki hak akses",
      });
    }

    next();
  };
};

import type { NextFunction, Request, Response } from "express";
import { verifikasiAccessToken } from "../service/token.service.ts";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        role: string;
      };
    }
  }
}

export const wajibLogin = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      message: "Token tidak ditemukan",
    });
    return;
  }

  const token = authHeader.slice(7).trim();
  try {
    const payload = verifikasiAccessToken(token);
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Token tidak valid atau kedaluwarsa",
    });
  }
};

export const periksaRole = (...roleDiizinkan: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roleDiizinkan.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "Anda tidak memiliki izin untuk mengakses resource ini",
      });
      return;
    }
    next();
  };
};
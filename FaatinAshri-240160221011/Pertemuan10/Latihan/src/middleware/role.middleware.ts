import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth.middleware";

export function periksaRole(...rolesDiizinkan: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Belum terautentikasi",
      });
    }

    if (!rolesDiizinkan.includes(req.user.role)) {
      return res.status(403).json({
        message: "Akses ditolak: role tidak memiliki izin",
      });
    }

    next();
  };
}
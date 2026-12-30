/**
 * Pertemuan 10 — Middleware Authentication (401) dan Authorization berbasis Role (403).
 */

import type { Request, Response, NextFunction } from "express";
import { verifikasiAccessToken, TokenError, type JwtPayload, type UserRole } from "../service/token.service.ts";

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

export const requireAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      code: "UNAUTHORIZED",
      message: "Token autentikasi tidak ditemukan",
    });
    return;
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    res.status(401).json({
      success: false,
      code: "UNAUTHORIZED",
      message: "Token autentikasi kosong",
    });
    return;
  }

  try {
    req.user = verifikasiAccessToken(token);
    next();
  } catch (err) {
    if (err instanceof TokenError) {
      res.status(err.statusCode).json({
        success: false,
        code: err.code,
        message: err.message,
      });
      return;
    }
    res.status(401).json({
      success: false,
      code: "UNAUTHORIZED",
      message: "Token tidak valid",
    });
  }
};

export const requireRole = (...allowedRoles: UserRole[]) =>
  (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        code: "UNAUTHORIZED",
        message: "Pengguna belum terautentikasi",
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        code: "FORBIDDEN",
        message: "Akses ditolak: role tidak memiliki izin",
      });
      return;
    }

    next();
  };

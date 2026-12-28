import type { Request, Response, NextFunction } from "express";
import { forbiddenError, unauthorizedError } from "../errors/app-error.ts";
import { tokenService, type UserTokenPayload } from "../service/token.service.ts";

export interface AuthenticatedRequest extends Request {
  user?: UserTokenPayload;
}

export const authenticateToken = (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || typeof authHeader !== "string") {
    return next(unauthorizedError("Akses ditolak: Header Authorization tidak ditemukan"));
  }

  if (!authHeader.startsWith("Bearer ")) {
    return next(unauthorizedError("Format header tidak valid. Gunakan format 'Bearer <token>'"));
  }

  const token = authHeader.substring(7).trim();
  if (!token) {
    return next(unauthorizedError("Akses ditolak: Token autentikasi kosong"));
  }

  try {
    req.user = tokenService.verifyAccessToken(token);
    return next();
  } catch (error) {
    return next(error);
  }
};

export const authorizeRoles = (...allowedRoles: string[]) => {
  const normalizedAllowedRoles = allowedRoles.map((r) => r.toUpperCase());

  return (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(unauthorizedError("Akses ditolak: Pengguna belum terautentikasi"));
    }

    const userRole = req.user.role.toUpperCase();
    if (!normalizedAllowedRoles.includes(userRole)) {
      return next(
        forbiddenError(`Akses terlarang: Role '${req.user.role}' tidak memiliki izin untuk mengakses resource ini`),
      );
    }

    return next();
  };
};

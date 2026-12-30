import type { Response, NextFunction } from "express";
import type { RequestWithContext } from "./request-context.middleware.ts";
import { verifyAccessToken, type JwtPayload, type UserRole } from "../services/token.service.ts";
import { forbiddenError, unauthorizedError } from "../errors/app-error.ts";

export interface AuthenticatedRequest extends RequestWithContext {
  user?: JwtPayload;
}

export const requireAuth = (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    next(unauthorizedError("Token autentikasi tidak ditemukan"));
    return;
  }

  const token = header.slice("Bearer ".length).trim();
  if (!token) {
    next(unauthorizedError("Token autentikasi kosong"));
    return;
  }

  try {
    req.user = verifyAccessToken(token);
    next();
  } catch (err) {
    next(err);
  }
};

export const requireRole = (...roles: UserRole[]) =>
  (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(unauthorizedError("Pengguna belum terautentikasi"));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(forbiddenError("Akses ditolak: role tidak memiliki izin"));
      return;
    }

    next();
  };

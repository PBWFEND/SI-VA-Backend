import type { NextFunction, Request, Response } from "express";
import { forbiddenError, unauthorizedError } from "../errors/app-error.ts";
import { verifyAccessToken, type AccessTokenClaims, type UserRole } from "../services/token.service.ts";

export interface AuthenticatedRequest extends Request {
  user?: AccessTokenClaims;
}

export function autentikasiWajib(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): void {
  const header = req.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    next(unauthorizedError("Token tidak ditemukan"));
    return;
  }

  const token = header.slice("Bearer ".length).trim();
  if (!token) {
    next(unauthorizedError("Token tidak ditemukan"));
    return;
  }

  const claims = verifyAccessToken(token);
  if (!claims) {
    next(unauthorizedError("Token tidak valid atau kedaluwarsa"));
    return;
  }

  req.user = claims;
  next();
}

export function periksaRole(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    const role = req.user?.role;
    if (!role) {
      next(unauthorizedError("Autentikasi diperlukan"));
      return;
    }
    if (!allowedRoles.includes(role)) {
      next(forbiddenError("Anda tidak memiliki izin untuk mengakses endpoint ini"));
      return;
    }
    next();
  };
}

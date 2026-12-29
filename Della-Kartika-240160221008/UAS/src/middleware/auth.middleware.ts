import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/AppError.ts";
import { tokenService } from "../service/token.service.ts";

/**
 * Memverifikasi JWT Access Token dari header Authorization: Bearer <token>.
 * Seluruh kegagalan diteruskan ke centralized errorHandler melalui next(AppError)
 * agar format response ({ success, message, code, requestId }) tetap konsisten.
 */
export function authenticateToken(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || typeof authHeader !== "string") {
    next(
      AppError.unauthorized(
        "Akses ditolak: Header Authorization tidak ditemukan",
        { reason: "TOKEN_MISSING" }
      )
    );
    return;
  }

  if (!authHeader.startsWith("Bearer ")) {
    next(
      AppError.unauthorized(
        "Format header tidak valid. Gunakan format 'Bearer <token>'",
        { reason: "TOKEN_FORMAT_INVALID" }
      )
    );
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    next(
      AppError.unauthorized("Akses ditolak: Token autentikasi kosong", {
        reason: "TOKEN_MISSING",
      })
    );
    return;
  }

  try {
    req.user = tokenService.verifyAccessToken(token);
    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Membatasi akses endpoint hanya untuk daftar role yang diizinkan (RBAC).
 */
export function authorizeRoles(...allowedRoles: string[]) {
  const normalizedAllowed = allowedRoles.map((r) => r.toUpperCase());

  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(
        AppError.unauthorized("Akses ditolak: Pengguna belum terautentikasi")
      );
      return;
    }

    const userRole = req.user.role.toUpperCase();
    if (!normalizedAllowed.includes(userRole)) {
      next(
        AppError.forbidden(
          `Akses terlarang: Peran '${userRole}' tidak memiliki izin untuk operasi ini`,
          { allowedRoles: normalizedAllowed, actualRole: userRole }
        )
      );
      return;
    }

    next();
  };
}

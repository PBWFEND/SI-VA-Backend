import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { konfigurasi } from "../config/env.js";
import { forbiddenError, unauthorizedError } from "../errors/app-error.js";

export interface AuthUser {
  id: number;
  email: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const authenticateToken: RequestHandler = (req, _res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return next(unauthorizedError("Access token tidak ditemukan"));
  }

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer" || !parts[1]) {
    return next(unauthorizedError("Format header Authorization tidak valid"));
  }

  try {
    const decoded = jwt.verify(parts[1], konfigurasi.jwtSecret, {
      algorithms: ["HS256"],
    });

    if (
      typeof decoded === "string" ||
      typeof decoded.id !== "number" ||
      typeof decoded.email !== "string" ||
      typeof decoded.role !== "string"
    ) {
      return next(unauthorizedError("Payload token tidak valid"));
    }

    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch {
    return next(unauthorizedError("Token tidak valid atau sudah kedaluwarsa"));
  }
};

export const authorizeRoles =
  (...allowedRoles: string[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) {
      return next(unauthorizedError("Autentikasi diperlukan"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        forbiddenError("Kamu tidak memiliki izin untuk mengakses endpoint ini"),
      );
    }

    next();
  };

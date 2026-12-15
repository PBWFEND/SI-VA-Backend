import jwt, { type SignOptions } from "jsonwebtoken";
import type { RequestHandler } from "express";
import { ambilKonfigurasi } from "../config/env.ts";
import { forbiddenError, unauthorizedError } from "../errors/app-error.ts";

export interface UserJwtPayload {
  sub: number;
  nama: string;
  nim: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: UserJwtPayload;
    }
  }
}

export function generateToken(payload: Omit<UserJwtPayload, "iat" | "exp">): string {
  const cfg = ambilKonfigurasi();
  const expiresIn = cfg.jwtExpiresIn as NonNullable<SignOptions["expiresIn"]>;
  return jwt.sign(payload, cfg.jwtSecret, { expiresIn, algorithm: "HS256" });
}

export const autentikasiWajib: RequestHandler = (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw unauthorizedError("Token Bearer tidak ditemukan atau format salah");
  }
  const token = authHeader.slice(7).trim();
  if (!token) {
    throw unauthorizedError("Token tidak boleh kosong");
  }
  try {
    const decoded = jwt.verify(token, ambilKonfigurasi().jwtSecret, {
      algorithms: ["HS256"],
    });
    req.user = decoded as unknown as UserJwtPayload;
    next();
  } catch {
    throw unauthorizedError("Token tidak valid atau telah kedaluwarsa");
  }
};

export const periksaRole = (...allowedRoles: string[]): RequestHandler => {
  return (req, _res, next) => {
    if (!req.user) {
      throw unauthorizedError("Pengguna belum terautentikasi");
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw forbiddenError(
        `Role '${req.user.role}' tidak memiliki izin untuk resource ini`
      );
    }
    next();
  };
};

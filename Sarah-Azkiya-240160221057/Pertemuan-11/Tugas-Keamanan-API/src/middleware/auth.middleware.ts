import "dotenv/config";
import jwt, { type SignOptions } from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";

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

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < 32) {
    throw new Error("JWT_SECRET wajib didefinisikan di environment (min 32 karakter)");
  }
  return secret.trim();
}

export function generateToken(payload: Omit<UserJwtPayload, "iat" | "exp">): string {
  const secret = getJwtSecret();
  const expiresIn = (process.env.JWT_EXPIRES_IN ?? "15m") as NonNullable<
    SignOptions["expiresIn"]
  >;
  return jwt.sign(payload, secret, { expiresIn, algorithm: "HS256" });
}

export const autentikasiWajib = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Akses ditolak: Token Bearer tidak ditemukan atau format salah",
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Akses ditolak: Token tidak boleh kosong",
    });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ["HS256"] });
    req.user = decoded as unknown as UserJwtPayload;
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Akses ditolak: Token tidak valid atau telah kedaluwarsa",
    });
  }
};

export const periksaRole = (...allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Akses ditolak: Pengguna belum terautentikasi",
      });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Akses ditolak: Anda tidak memiliki izin untuk resource ini",
      });
    }
    return next();
  };
};

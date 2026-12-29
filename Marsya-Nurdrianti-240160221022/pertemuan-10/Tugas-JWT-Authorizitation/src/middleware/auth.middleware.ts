import type { NextFunction, Request, Response } from "express";
import {
  verifyAccessToken,
  type AccessTokenClaims,
  type UserRole,
} from "../service/token.service.ts";

export interface RequestTerautentikasi extends Request {
  klaim?: AccessTokenClaims;
}

export const autentikasiWajib = (
  request: RequestTerautentikasi,
  response: Response,
  next: NextFunction
): void => {
  const header = request.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    response.status(401).json({
      success: false,
      message: "Token tidak ditemukan",
    });
    return;
  }

  const token = header.slice("Bearer ".length).trim();
  if (!token) {
    response.status(401).json({
      success: false,
      message: "Token tidak ditemukan",
    });
    return;
  }

  const klaim = verifyAccessToken(token);
  if (!klaim) {
    response.status(401).json({
      success: false,
      message: "Token tidak valid atau kedaluwarsa",
    });
    return;
  }

  request.klaim = klaim;
  next();
};

export const periksaRole =
  (...roleDiizinkan: UserRole[]) =>
  (
    request: RequestTerautentikasi,
    response: Response,
    next: NextFunction
  ): void => {
    const role = request.klaim?.role;
    if (!role || !roleDiizinkan.includes(role)) {
      response.status(403).json({
        success: false,
        message: "Anda tidak memiliki izin untuk mengakses endpoint ini",
      });
      return;
    }

    next();
  };

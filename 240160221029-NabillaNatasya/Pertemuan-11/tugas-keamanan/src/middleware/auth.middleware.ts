/**
 * Pertemuan 10 — Middleware authentication & role-based authorization.
 */

import type { NextFunction, Request, Response } from "express";
import { verifikasiToken } from "../service/token.service.ts";

export type RequestTerautentikasi = Request & {
  klaim?: { sub: number; role: string };
};

/**
 * Middleware authentication (HTTP 401):
 * Menolak request tanpa header Authorization: Bearer <token> atau token tidak valid/kedaluwarsa.
 */
export const autentikasiWajib = (
  request: RequestTerautentikasi,
  response: Response,
  next: NextFunction
) => {
  const header = request.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    return response.status(401).json({
      success: false,
      message: "Token tidak ditemukan",
    });
  }

  const token = header.slice("Bearer ".length).trim();
  const klaim = verifikasiToken(token);
  if (!klaim) {
    return response.status(401).json({
      success: false,
      message: "Token tidak valid atau kedaluwarsa",
    });
  }

  request.klaim = klaim;
  next();
};

/**
 * Middleware authorization berbasis role (HTTP 403):
 * Hanya meneruskan request bila role pada klaim token termasuk dalam daftar roleDiizinkan.
 */
export const periksaRole =
  (...roleDiizinkan: string[]) =>
  (request: RequestTerautentikasi, response: Response, next: NextFunction) => {
    const role = request.klaim?.role;
    if (!role || !roleDiizinkan.includes(role)) {
      return response.status(403).json({
        success: false,
        message: "Anda tidak memiliki izin untuk mengakses endpoint ini",
      });
    }
    next();
  };


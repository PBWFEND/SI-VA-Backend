import type { Request, RequestHandler } from "express";
import { forbiddenError, unauthorizedError } from "../errors/app-error.ts";
import { type KlaimToken, verifikasiAccessToken } from "../service/token.service.ts";
import type { RolePengguna } from "../validation/auth.validation.ts";

export interface RequestTerautentikasi extends Request {
  requestId?: string;
  klaim?: KlaimToken;
}

export const autentikasiWajib: RequestHandler = (request, _response, next) => {
  const header = request.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    next(unauthorizedError("Token autentikasi tidak ditemukan"));
    return;
  }

  const token = header.slice("Bearer ".length).trim();
  if (token === "") {
    next(unauthorizedError("Token autentikasi kosong"));
    return;
  }

  const klaim = verifikasiAccessToken(token);
  if (klaim === null) {
    next(unauthorizedError("Token tidak valid atau telah kedaluwarsa"));
    return;
  }

  (request as RequestTerautentikasi).klaim = klaim;
  next();
};

export const periksaRole =
  (...roleDiizinkan: RolePengguna[]): RequestHandler =>
  (request, _response, next) => {
    const klaim = (request as RequestTerautentikasi).klaim;
    if (klaim === undefined) {
      next(unauthorizedError("Autentikasi diperlukan"));
      return;
    }

    if (!roleDiizinkan.includes(klaim.role)) {
      next(forbiddenError("Anda tidak memiliki izin untuk mengakses endpoint ini"));
      return;
    }

    next();
  };

import type { RequestHandler } from "express";
import { forbiddenError, unauthorizedError } from "../errors/app-error.ts";
import { verifikasiToken } from "../service/token.service.ts";
import type { RequestBerId } from "./request-context.middleware.ts";

export type RequestTerautentikasi = RequestBerId & {
  klaim?: { sub: number; role: string };
};

export const autentikasiWajib: RequestHandler = (request, _response, next) => {
  const header = request.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    next(unauthorizedError("Token tidak ditemukan"));
    return;
  }

  const token = header.slice("Bearer ".length).trim();
  const klaim = verifikasiToken(token);
  if (!klaim) {
    next(unauthorizedError("Token tidak valid atau kedaluwarsa"));
    return;
  }

  (request as RequestTerautentikasi).klaim = klaim;
  next();
};

export const periksaRole =
  (...roleDiizinkan: string[]): RequestHandler =>
  (request, _response, next) => {
    const role = (request as RequestTerautentikasi).klaim?.role;
    if (!role || !roleDiizinkan.includes(role)) {
      next(forbiddenError("Anda tidak memiliki izin untuk endpoint ini"));
      return;
    }
    next();
  };

/**
 * Middleware autentikasi dan otorisasi berbasis JWT.
 */

import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ambilKonfigurasi } from "../config/env.ts";
import { forbiddenError, unauthorizedError } from "../errors/app-error.ts";

export type PayloadToken = {
  sub: number;
  email: string;
  role: "admin" | "anggota";
};

export type RequestAuth = Request & { user?: PayloadToken };

const ambilToken = (request: Request): string | null => {
  const header = request.header("authorization");
  if (!header) return null;
  const [skema, token] = header.split(" ");
  if (skema?.toLowerCase() !== "bearer" || !token) return null;
  return token;
};

export const wajibAuth = (request: Request, _response: Response, next: NextFunction): void => {
  const token = ambilToken(request);
  if (!token) {
    next(unauthorizedError("Token Bearer diperlukan pada header Authorization"));
    return;
  }

  try {
    const konfigurasi = ambilKonfigurasi();
    const payload = jwt.verify(token, konfigurasi.jwtSecret);
    if (typeof payload !== "object" || payload === null) {
      next(unauthorizedError("Token tidak valid"));
      return;
    }
    const data = payload as Record<string, unknown>;
    const sub = data.sub;
    const email = data.email;
    const role = data.role;
    if (typeof sub !== "number" || typeof email !== "string" || (role !== "admin" && role !== "anggota")) {
      next(unauthorizedError("Payload token tidak valid"));
      return;
    }
    (request as RequestAuth).user = { sub, email, role };
    next();
  } catch {
    next(unauthorizedError("Token tidak valid atau kedaluwarsa"));
  }
};

export const wajibRole = (...roles: Array<"admin" | "anggota">) => {
  return (request: Request, _response: Response, next: NextFunction): void => {
    const user = (request as RequestAuth).user;
    if (!user) {
      next(unauthorizedError("Autentikasi diperlukan"));
      return;
    }
    if (!roles.includes(user.role)) {
      next(forbiddenError("Role Anda tidak diizinkan mengakses endpoint ini"));
      return;
    }
    next();
  };
};

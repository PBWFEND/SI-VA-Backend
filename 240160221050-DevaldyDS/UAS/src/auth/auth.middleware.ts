import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { konfigurasi } from "../config/env.js";
import { forbiddenError, unauthorizedError } from "../errors/app-error.js";
import type { RolePengguna } from "../types/express.js";

const isRole = (nilai: unknown): nilai is RolePengguna =>
  nilai === "admin" || nilai === "mahasiswa";

export const authenticate: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    next(unauthorizedError("Access token tidak ditemukan"));
    return;
  }

  const token = header.slice(7).trim();
  if (token === "") {
    next(unauthorizedError("Access token tidak ditemukan"));
    return;
  }

  try {
    const payload = jwt.verify(token, konfigurasi.jwtSecret, {
      algorithms: ["HS256"],
    });
    if (typeof payload !== "object" || payload === null) {
      next(unauthorizedError("Access token tidak valid"));
      return;
    }

    const sub = (payload as { sub?: unknown }).sub;
    const email = (payload as { email?: unknown }).email;
    const role = (payload as { role?: unknown }).role;

    if (
      typeof sub !== "string" ||
      !/^[1-9]\d*$/.test(sub) ||
      typeof email !== "string" ||
      !isRole(role)
    ) {
      next(unauthorizedError("Payload access token tidak valid"));
      return;
    }

    req.user = { id: Number(sub), email, role };
    next();
  } catch {
    next(unauthorizedError("Access token tidak valid atau kedaluwarsa"));
  }
};

export const authorize = (...roles: RolePengguna[]): RequestHandler => {
  return (req, _res, next) => {
    if (!req.user) {
      next(unauthorizedError("Autentikasi diperlukan"));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(forbiddenError("Kamu tidak memiliki izin untuk mengakses endpoint ini"));
      return;
    }
    next();
  };
};

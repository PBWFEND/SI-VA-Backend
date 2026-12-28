/**
 * Pertemuan 9 — Controller Layer: Authentication
 * Nama  : Eka Barreeq Ibrahim
 * NIM   : 240160221010
 * Kelas : SI-VA
 */

import type { RequestHandler } from "express";
import { autentikasi, buatAkun } from "../service/auth.service.ts";

const isUniqueConstraintError = (error: unknown): boolean => {
  if (!(error instanceof Error)) return false;
  const code = (error as Error & { code?: unknown }).code;
  return code === "P2002";
};

const validasiEmail = (email: string | undefined): boolean => {
  if (!email) return false;
  const posisiAt = email.indexOf("@");
  const posisiTitik = email.lastIndexOf(".");
  return (
    posisiAt > 0 &&
    posisiAt === email.lastIndexOf("@") &&
    posisiTitik > posisiAt + 1 &&
    posisiTitik < email.length - 1 &&
    !email.includes(" ")
  );
};

const bacaKredensial = (body: unknown, isRegister: boolean) => {
  const errors: string[] = [];
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { errors: ["Body harus berupa object JSON"], data: undefined };
  }

  const record = body as Record<string, unknown>;
  const nim = typeof record.nim === "string" ? record.nim.trim() : undefined;
  const nama = typeof record.nama === "string" ? record.nama.trim() : undefined;
  const email = typeof record.email === "string" ? record.email.trim().toLowerCase() : undefined;
  const password = typeof record.password === "string" ? record.password : undefined;

  if (isRegister) {
    if (!nim || !/^\d{8,16}$/.test(nim)) {
      errors.push("nim wajib berupa 8-16 digit angka");
    }
    if (!nama || nama.length < 2) {
      errors.push("nama wajib diisi (minimal 2 karakter)");
    }
  }
  if (!validasiEmail(email)) {
    errors.push("email harus memiliki format yang valid");
  }
  if (password === undefined || password.length < 8) {
    errors.push("password wajib berupa string minimal 8 karakter");
  }

  if (errors.length > 0 || email === undefined || password === undefined) {
    return { errors, data: undefined };
  }

  return {
    errors,
    data: {
      ...(isRegister && nim !== undefined && { nim }),
      ...(isRegister && nama !== undefined && { nama }),
      email,
      password,
    },
  };
};

/** POST /auth/register — buat akun baru (201), tolak duplikat email/nim (409). */
export const handlerRegister: RequestHandler = async (request, response) => {
  const { data, errors } = bacaKredensial(request.body, true);
  if (errors.length > 0 || !data?.nim || !data.nama) {
    response.status(400).json({ success: false, message: "Validasi gagal", errors });
    return;
  }

  try {
    const pengguna = await buatAkun({
      nim: data.nim,
      nama: data.nama,
      email: data.email,
      password: data.password,
    });
    response.status(201).json({ success: true, message: "Akun berhasil dibuat", data: pengguna });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      response.status(409).json({ success: false, message: "NIM atau email sudah terdaftar" });
      return;
    }
    throw error;
  }
};

/** POST /auth/login — pesan 401 seragam agar tidak membocorkan keberadaan email. */
export const handlerLogin: RequestHandler = async (request, response) => {
  const { data, errors } = bacaKredensial(request.body, false);
  if (errors.length > 0 || !data) {
    response.status(400).json({ success: false, message: "Validasi gagal", errors });
    return;
  }

  const pengguna = await autentikasi(data.email, data.password);
  if (!pengguna) {
    response.status(401).json({ success: false, message: "Email atau password tidak sesuai" });
    return;
  }

  response.status(200).json({ success: true, message: "Login berhasil", data: pengguna });
};
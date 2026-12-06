
/**
 * Pertemuan 9 — Controller authentication.
 * Memvalidasi request dan mengatur response HTTP.
 */

import type { RequestHandler } from "express";
import { autentikasi, buatAkun } from "../service/auth.service.ts";

type DataKredensial = {
  nama?: string;
  nim?: string;
  email: string;
  password: string;
};

const isUniqueConstraintError = (error: unknown) => {
  if (!(error instanceof Error)) return false;

  return (error as Error & { code?: unknown }).code === "P2002";
};

const bacaKredensial = (
  body: unknown,
  perluNama: boolean
): { errors: string[]; data?: DataKredensial } => {
  const errors: string[] = [];

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { errors: ["Body harus berupa object JSON"] };
  }

  const record = body as Record<string, unknown>;

  const nama =
    typeof record.nama === "string" ? record.nama.trim() : undefined;

  const nim =
    typeof record.nim === "string" ? record.nim.trim() : undefined;

  const email =
    typeof record.email === "string"
      ? record.email.trim().toLowerCase()
      : undefined;

  const password =
    typeof record.password === "string" ? record.password : undefined;

  const emailValid =
    email !== undefined &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (perluNama && !nama) {
    errors.push("nama wajib diisi");
  }

  if (perluNama && !nim) {
    errors.push("nim wajib diisi");
  } else if (perluNama && !/^\d{12}$/.test(nim!)) {
    errors.push("nim harus terdiri dari 12 digit angka");
  }

  if (!emailValid) {
    errors.push("email harus memiliki format yang valid");
  }

  if (password === undefined || password.length < 8) {
    errors.push("password wajib berupa string minimal 8 karakter");
  }

  if (errors.length > 0 || email === undefined || password === undefined) {
    return { errors };
  }

  return {
    errors,
    data: {
      ...(perluNama ? { nama, nim } : {}),
      email,
      password,
    },
  };
};

/** Register akun baru. */
export const handlerRegister: RequestHandler = async (request, response) => {
  const { data, errors } = bacaKredensial(request.body, true);

  if (errors.length > 0 || !data?.nama || !data.nim) {
    response.status(400).json({
      success: false,
      message: "Validasi gagal",
      errors,
    });
    return;
  }

  try {
    const pengguna = await buatAkun({
      nama: data.nama,
      nim: data.nim,
      email: data.email,
      password: data.password,
    });

    response.status(201).json({
      success: true,
      message: "Akun berhasil dibuat",
      data: pengguna,
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      response.status(409).json({
        success: false,
        message: "Email atau NIM sudah terdaftar",
      });
      return;
    }

    throw error;
  }
};

/** Login menggunakan email dan password. */
export const handlerLogin: RequestHandler = async (request, response) => {
  const { data, errors } = bacaKredensial(request.body, false);

  if (errors.length > 0 || !data) {
    response.status(400).json({
      success: false,
      message: "Validasi gagal",
      errors,
    });
    return;
  }

  const pengguna = await autentikasi(data.email, data.password);

  if (!pengguna) {
    response.status(401).json({
      success: false,
      message: "Email atau password tidak sesuai",
    });
    return;
  }

  response.status(200).json({
    success: true,
    message: "Login berhasil",
    data: pengguna,
  });
};

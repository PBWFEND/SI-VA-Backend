/**
 * Pertemuan 9 — Controller authentication.
 * Tujuan: memvalidasi request dan memilih status HTTP tanpa memaparkan hash.
 * Cara menjalankan: handler dipasangkan pada auth.routes.ts.
 * Contoh pengujian: kirim JSON register/login ke endpoint terkait.
 */

import type { RequestHandler } from "express";
import { autentikasi, buatAkun } from "../service/auth.service.ts";

type DataKredensial = {
  nama?: string;
  nim?: string;
  email: string;
  password: string;
};

/** Mengenali konflik unique Prisma tanpa mengirim detail error database ke client. */
const isUniqueConstraintError = (error: unknown) => {
  if (!(error instanceof Error)) {
    return false;
  }

  const code = (error as Error & { code?: unknown }).code;
  return code === "P2002";
};

/** Mengekstrak nilai bertipe benar sebelum data request diteruskan ke service. */
const bacaKredensial = (body: unknown, perluNama: boolean) => {
  const errors: string[] = [];

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { errors: ["Body harus berupa object JSON"], data: undefined };
  }

  const record = body as Record<string, unknown>;
  const nama = typeof record.nama === "string" ? record.nama.trim() : undefined;
  const nim = typeof record.nim === "string" ? record.nim.trim() : undefined;
  const email = typeof record.email === "string" ? record.email.trim().toLowerCase() : undefined;
  const password = typeof record.password === "string" ? record.password : undefined;

  const posisiAt = email?.indexOf("@") ?? -1;
  const posisiTitik = email?.lastIndexOf(".") ?? -1;
  const emailValid = email !== undefined
    && posisiAt > 0
    && posisiAt === email.lastIndexOf("@")
    && posisiTitik > posisiAt + 1
    && posisiTitik < email.length - 1
    && !email.includes(" ");

  if (perluNama && !nama) errors.push("nama wajib diisi");

  if (perluNama && (!nim || !/^\d{12}$/.test(nim))) {
    errors.push("NIM wajib diisi dan harus terdiri dari 12 angka");
  }

  if (!emailValid) {
    errors.push("email harus memiliki format yang valid");
  }

  if (password === undefined || password.length < 8) {
    errors.push("password wajib berupa string minimal 8 karakter");
  }

  if (errors.length > 0 || email === undefined || password === undefined) {
    return { errors, data: undefined };
  }

  const data: DataKredensial = {
    ...(perluNama && nama !== undefined && { nama }),
    ...(perluNama && nim !== undefined && { nim }),
    email,
    password,
  };

  return { errors, data };
};

/** Membuat akun dengan status 201 dan menangani konflik unique email atau NIM sebagai 409. */
export const handlerRegister: RequestHandler = async (request, response) => {
  const { data, errors } = bacaKredensial(request.body, true);

  if (errors.length > 0 || !data?.nama || !data.nim) {
    response.status(400).json({ success: false, message: "Validasi gagal", errors });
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
    console.error("ERROR REGISTER:", error);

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

/** Mengirim pesan gagal yang sama agar response tidak mengungkap keberadaan email. */
export const handlerLogin: RequestHandler = async (request, response) => {
  const { data, errors } = bacaKredensial(request.body, false);

  if (errors.length > 0 || !data) {
    response.status(400).json({ success: false, message: "Validasi gagal", errors });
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
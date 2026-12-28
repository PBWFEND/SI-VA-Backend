import type { Request, Response } from "express";
import { validationError } from "../errors/app-error.ts";
import { authService } from "../service/auth.service.ts";
import type { AuthenticatedRequest } from "../middleware/auth.middleware.ts";

const isValidEmail = (email: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const register = async (req: Request, res: Response) => {
  if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
    throw validationError(undefined, "Request body harus berupa JSON object yang valid");
  }

  const { nim, nama, email, password, role } = req.body;
  const errors: string[] = [];

  if (role !== undefined && !["ADMIN", "DOSEN", "STAF", "MAHASISWA"].includes(String(role).toUpperCase())) {
    errors.push("Pilihan role tidak valid. Pilihan: ADMIN, DOSEN, STAF, MAHASISWA");
  }

  if (typeof nim !== "string" || nim.trim() === "") {
    errors.push("Field 'nim' wajib diisi dengan teks tidak kosong");
  } else if (!/^\d{8,20}$/.test(nim.trim())) {
    errors.push("Format 'nim' harus berupa 8-20 digit angka");
  }

  if (typeof nama !== "string" || nama.trim() === "") {
    errors.push("Field 'nama' wajib diisi dengan teks tidak kosong");
  } else if (nama.trim().length < 2 || nama.trim().length > 100) {
    errors.push("Panjang 'nama' harus antara 2 hingga 100 karakter");
  }

  if (typeof email !== "string" || email.trim() === "") {
    errors.push("Field 'email' wajib diisi");
  } else if (!isValidEmail(email.trim())) {
    errors.push("Format 'email' tidak valid");
  }

  if (typeof password !== "string" || password === "") {
    errors.push("Field 'password' wajib diisi");
  } else if (password.length < 8) {
    errors.push("Password minimal harus 8 karakter");
  }

  if (errors.length > 0) {
    throw validationError(errors, "Validasi pendaftaran akun gagal");
  }

  const user = await authService.register({
    nim: nim.trim(),
    nama: nama.trim(),
    email: email.trim(),
    password,
    role: role ? String(role) : undefined,
  });

  return res.status(201).json({
    success: true,
    message: "Pendaftaran akun berhasil",
    data: user,
  });
};

export const login = async (req: Request, res: Response) => {
  if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
    throw validationError(undefined, "Request body harus berupa JSON object yang valid");
  }

  const { email, password } = req.body;
  const errors: string[] = [];

  if (typeof email !== "string" || email.trim() === "") {
    errors.push("Field 'email' wajib diisi");
  }
  if (typeof password !== "string" || password === "") {
    errors.push("Field 'password' wajib diisi");
  }

  if (errors.length > 0) {
    throw validationError(errors, "Validasi login gagal");
  }

  const result = await authService.login({
    email: email.trim(),
    password,
  });

  return res.status(200).json({
    success: true,
    message: "Autentikasi berhasil",
    data: result.user,
    token: result.token,
    tokenType: result.tokenType,
    expiresIn: result.expiresIn,
  });
};

export const me = async (req: AuthenticatedRequest, res: Response) => {
  return res.status(200).json({
    success: true,
    message: "Data profil pengguna yang terotentikasi",
    data: req.user,
  });
};

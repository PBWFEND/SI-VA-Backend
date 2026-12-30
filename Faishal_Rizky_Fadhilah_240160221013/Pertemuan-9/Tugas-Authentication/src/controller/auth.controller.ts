/**
 * Pertemuan 9 — Controller authentication.
 * Tujuan: memvalidasi request body register/login dan menyusun response HTTP yang aman tanpa password/hash.
 * Tidak mencetak password/hash ke log dan tidak menghasilkan JWT (cakupan P10).
 */

import type { Request, Response, NextFunction } from "express";
import { authService } from "../service/auth.service.ts";

const NIM_PATTERN = /^\d{12}$/;
const LOGIN_FAILED_MESSAGE = "Email atau password tidak sesuai";

/**
 * Memeriksa apakah value berupa objek JSON biasa (bukan null atau array).
 */
const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Memvalidasi format email dasar tanpa regex berlebihan.
 */
const isValidEmail = (email: string): boolean => {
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

/**
 * Controller registrasi akun pengguna baru.
 * POST /auth/register
 */
export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!isPlainObject(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Request body harus berupa objek JSON yang valid",
      });
    }

    const errors: string[] = [];
    const { nama, email, nim, password } = req.body;

    if (typeof nama !== "string" || nama.trim() === "") {
      errors.push("Field 'nama' wajib berupa teks dan tidak boleh kosong");
    }

    const emailTrimmed = typeof email === "string" ? email.trim().toLowerCase() : undefined;
    if (emailTrimmed === undefined || !isValidEmail(emailTrimmed)) {
      errors.push("Field 'email' wajib berupa alamat email yang valid");
    }

    const nimTrimmed = typeof nim === "string" ? nim.trim() : undefined;
    if (nimTrimmed === undefined || !NIM_PATTERN.test(nimTrimmed)) {
      errors.push("Field 'nim' wajib berupa string tepat 12 digit angka");
    }

    if (typeof password !== "string" || password.length < 8) {
      errors.push("Field 'password' wajib berupa teks minimal 8 karakter");
    }

    if (
      errors.length > 0 ||
      typeof nama !== "string" ||
      emailTrimmed === undefined ||
      nimTrimmed === undefined ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Validasi gagal",
        errors,
      });
    }

    const pengguna = await authService.buatAkun({
      nama: nama.trim(),
      email: emailTrimmed,
      nim: nimTrimmed,
      password,
    });

    return res.status(201).json({
      success: true,
      message: "Akun berhasil dibuat",
      data: pengguna,
    });
  } catch (error) {
    // ConflictError (409) dan error tak terduga (500) ditangani terpusat di app.ts
    next(error);
  }
};

/**
 * Controller autentikasi login pengguna.
 * POST /auth/login
 * Catatan: tidak menerapkan aturan minimal 8 karakter pada login; hanya memeriksa string non-kosong.
 */
export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!isPlainObject(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Request body harus berupa objek JSON yang valid",
      });
    }

    const errors: string[] = [];
    const { email, password } = req.body;

    const emailTrimmed = typeof email === "string" ? email.trim().toLowerCase() : undefined;
    if (emailTrimmed === undefined || !isValidEmail(emailTrimmed)) {
      errors.push("Field 'email' wajib berupa alamat email yang valid");
    }

    if (typeof password !== "string" || password.length === 0) {
      errors.push("Field 'password' wajib berupa teks dan tidak boleh kosong");
    }

    if (errors.length > 0 || emailTrimmed === undefined || typeof password !== "string") {
      return res.status(400).json({
        success: false,
        message: "Validasi gagal",
        errors,
      });
    }

    const pengguna = await authService.autentikasi(emailTrimmed, password);
    if (!pengguna) {
      return res.status(401).json({
        success: false,
        message: LOGIN_FAILED_MESSAGE,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Login berhasil",
      data: pengguna,
    });
  } catch (error) {
    next(error);
  }
};

export const authController = {
  register,
  login,
};

export default authController;

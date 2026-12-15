import type { Request, Response } from "express";
import { authService } from "../service/auth.service.ts";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NIM_REGEX = /^\d{8,15}$/;

export const authController = {
  async register(req: Request, res: Response) {
    if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Body request harus berupa objek JSON",
      });
    }

    const { nama, nim, email, password, role } = req.body as Record<string, unknown>;
    const errors: string[] = [];

    if (role !== undefined) {
      errors.push("Field role tidak diizinkan saat registrasi publik");
    }
    if (typeof nama !== "string" || nama.trim().length < 2 || nama.trim().length > 80) {
      errors.push("nama wajib berupa string 2-80 karakter");
    }
    if (typeof nim !== "string" || !NIM_REGEX.test(nim.trim())) {
      errors.push("nim wajib berupa string 8-15 digit angka");
    }
    if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim()) || email.trim().length > 100) {
      errors.push("email tidak valid atau melebihi batas panjang");
    }
    if (typeof password !== "string" || password.length < 8 || password.length > 72) {
      errors.push("password wajib minimal 8 karakter dan maksimal 72 karakter");
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validasi registrasi gagal",
        details: errors,
      });
    }

    const user = await authService.register({
      nama: nama as string,
      nim: nim as string,
      email: email as string,
      password: password as string,
    });

    return res.status(201).json({
      success: true,
      message: "Registrasi berhasil",
      data: user,
    });
  },

  async login(req: Request, res: Response) {
    if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Body request harus berupa objek JSON",
      });
    }

    const { email, password } = req.body as Record<string, unknown>;
    const errors: string[] = [];

    if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
      errors.push("email wajib berupa string email yang valid");
    }
    if (typeof password !== "string" || password.length === 0) {
      errors.push("password wajib diisi");
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validasi login gagal",
        details: errors,
      });
    }

    const result = await authService.login({
      email: email as string,
      password: password as string,
    });

    return res.status(200).json({
      success: true,
      message: "Login berhasil",
      data: result,
    });
  },
};

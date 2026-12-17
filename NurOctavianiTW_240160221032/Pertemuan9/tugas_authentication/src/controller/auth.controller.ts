import type { Request, Response, NextFunction } from "express";
import { authService } from "../service/auth.service.ts";
import { ConflictError } from "../service/buku.service.ts";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NIM_REGEX = /^\d{8,15}$/;

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!isPlainObject(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Request body harus berupa objek JSON yang valid",
      });
    }

    const body = req.body;
    const errors: string[] = [];

    if (Object.prototype.hasOwnProperty.call(body, "role")) {
      errors.push("Field 'role' tidak dapat ditentukan melalui registrasi publik");
    }

    const nim = typeof body.nim === "string" ? body.nim.trim() : "";
    if (typeof body.nim !== "string" || !NIM_REGEX.test(nim)) {
      errors.push("Field 'nim' harus berupa string berisi 8 sampai 15 digit angka");
    }

    const nama = typeof body.nama === "string" ? body.nama.trim() : "";
    if (typeof body.nama !== "string" || nama.length < 2 || nama.length > 100) {
      errors.push("Field 'nama' harus berupa teks dengan panjang 2 sampai 100 karakter");
    }

    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (typeof body.email !== "string" || !EMAIL_REGEX.test(email) || email.length > 120) {
      errors.push("Field 'email' harus berupa alamat email yang valid");
    }

    const password = body.password;
    if (typeof password !== "string" || password.length < 8 || password.length > 128) {
      errors.push("Field 'password' harus berupa teks dengan panjang 8 sampai 128 karakter");
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Data registrasi tidak valid",
        details: errors,
      });
    }

    const pengguna = await authService.register({
      nim,
      nama,
      email,
      password: password as string,
    });

    return res.status(201).json({
      success: true,
      message: "Registrasi berhasil",
      data: pengguna,
    });
  } catch (error) {
    if (error instanceof ConflictError) {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!isPlainObject(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Request body harus berupa objek JSON yang valid",
      });
    }

    const body = req.body;
    const errors: string[] = [];

    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (typeof body.email !== "string" || !EMAIL_REGEX.test(email)) {
      errors.push("Field 'email' harus berupa alamat email yang valid");
    }

    const password = body.password;
    if (typeof password !== "string" || password.length === 0 || password.length > 128) {
      errors.push("Field 'password' wajib diisi dan berupa teks");
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Data login tidak valid",
        details: errors,
      });
    }

    const pengguna = await authService.login(email, password as string);
    if (!pengguna) {
      // Pesan sengaja disamakan untuk email tidak ditemukan maupun password salah.
      return res.status(401).json({
        success: false,
        message: "Email atau password salah",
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

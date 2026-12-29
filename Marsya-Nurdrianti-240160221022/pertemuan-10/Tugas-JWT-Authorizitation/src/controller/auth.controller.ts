import type { NextFunction, Request, Response } from "express";
import {
  DuplicateAccountError,
  loginUser,
  registerUser,
} from "../service/auth.service.ts";
import { signAccessToken } from "../service/token.service.ts";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NIM_PATTERN = /^\d{8,20}$/;

export async function register(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const body: unknown = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({
        success: false,
        message: "Request body harus berupa objek JSON",
      });
    }

    const data = body as Record<string, unknown>;

    // Registrasi publik selalu menetapkan role "mahasiswa"; client tidak boleh memilih role sendiri.
    if ("role" in data) {
      return res.status(400).json({
        success: false,
        message: "Field role tidak boleh dikirim melalui endpoint register publik",
      });
    }

    const allowedKeys = new Set(["nama", "nim", "email", "password"]);
    const unknownKeys = Object.keys(data).filter((key) => !allowedKeys.has(key));
    if (unknownKeys.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Field tidak dikenal: ${unknownKeys.join(", ")}`,
      });
    }

    const { nama, nim, email, password } = data;

    if (
      typeof nama !== "string" ||
      nama.trim().length < 2 ||
      typeof nim !== "string" ||
      !NIM_PATTERN.test(nim.trim()) ||
      typeof email !== "string" ||
      !EMAIL_PATTERN.test(email.trim()) ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Input tidak valid: nama minimal 2 karakter, NIM 8-20 digit, email valid, dan password minimal 8 karakter",
      });
    }

    const user = await registerUser({ nama, nim, email, password });
    return res.status(201).json({
      success: true,
      message: "Registrasi berhasil",
      data: user,
    });
  } catch (error) {
    if (error instanceof DuplicateAccountError) {
      return res.status(409).json({ success: false, message: error.message });
    }

    // Menangani race condition saat dua request mendaftarkan email/NIM sama.
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? (error as { code: unknown }).code
        : undefined;
    if (code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Email atau NIM sudah terdaftar",
      });
    }
    return next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const body: unknown = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({
        success: false,
        message: "Request body harus berupa objek JSON",
      });
    }

    const data = body as Record<string, unknown>;
    const { email, password } = data;
    if (
      typeof email !== "string" ||
      !EMAIL_PATTERN.test(email.trim()) ||
      typeof password !== "string" ||
      password.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Email dan password harus diisi dengan format yang valid",
      });
    }

    const user = await loginUser(email, password);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Email atau password salah",
      });
    }

    const token = signAccessToken(user.id, user.role);

    return res.status(200).json({
      success: true,
      message: "Login berhasil",
      data: {
        token,
        user,
      },
    });
  } catch (error) {
    return next(error);
  }
}

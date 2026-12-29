import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/AppError.ts";
import { logger } from "../logger/logger.ts";
import { authService } from "../service/auth.service.ts";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function register(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (
      typeof req.body !== "object" ||
      req.body === null ||
      Array.isArray(req.body)
    ) {
      throw AppError.validationError(
        "Request body harus berupa JSON object yang valid"
      );
    }

    const { nim, nama, email, password } = req.body as Record<string, unknown>;

    if (typeof nim !== "string" || !/^\d{8,20}$/.test(nim.trim())) {
      throw AppError.validationError(
        "Format 'nim' harus berupa 8-20 digit angka murni",
        { field: "nim" }
      );
    }

    if (
      typeof nama !== "string" ||
      nama.trim().length < 2 ||
      nama.trim().length > 100
    ) {
      throw AppError.validationError(
        "Panjang 'nama' harus antara 2 hingga 100 karakter",
        { field: "nama" }
      );
    }

    if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
      throw AppError.validationError("Format email tidak valid", {
        field: "email",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      throw AppError.validationError("Kata sandi minimal 8 karakter", {
        field: "password",
      });
    }

    // Sengaja tidak meneruskan req.body.role agar pendaftar publik selalu menjadi MAHASISWA
    const user = await authService.registerUser({
      nim,
      nama,
      email,
      password,
    });

    logger.info("Registrasi pengguna baru berhasil", {
      requestId: req.requestId,
      context: { userId: user.id, role: user.role },
    });

    res.status(201).json({
      success: true,
      message: "Registrasi pengguna berhasil",
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (
      typeof req.body !== "object" ||
      req.body === null ||
      Array.isArray(req.body)
    ) {
      throw AppError.validationError(
        "Request body harus berupa JSON object yang valid"
      );
    }

    const { email, password } = req.body as Record<string, unknown>;

    if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
      throw AppError.validationError("Format email tidak valid", {
        field: "email",
      });
    }

    if (typeof password !== "string" || password.length === 0) {
      throw AppError.validationError("Kata sandi wajib diisi", {
        field: "password",
      });
    }

    const result = await authService.loginUser({ email, password });

    logger.info("Pengguna berhasil login", {
      requestId: req.requestId,
      context: { userId: result.user.id, role: result.user.role },
    });

    res.status(200).json({
      success: true,
      message: "Login berhasil",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function me(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw AppError.unauthorized("Pengguna belum terautentikasi");
    }

    const profile = await authService.getUserProfile(req.user.sub);

    res.status(200).json({
      success: true,
      message: "Profil pengguna berhasil diambil",
      data: profile,
    });
  } catch (error) {
    next(error);
  }
}

import type { Request, Response, NextFunction } from "express";
import * as authService from "../service/auth.service.ts";

const isUniqueConstraintError = (error: unknown) => {
  if (!(error instanceof Error)) return false;
  return (error as Error & { code?: unknown }).code === "P2002";
};

const validasiKredensial = (body: unknown, perluNama: boolean) => {
  const errors: string[] = [];
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { errors: ["Body harus berupa object JSON"], data: undefined };
  }

  const record = body as Record<string, unknown>;
  const nama = typeof record.nama === "string" ? record.nama.trim() : undefined;
  const email = typeof record.email === "string" ? record.email.trim().toLowerCase() : undefined;
  const password = typeof record.password === "string" ? record.password : undefined;

  const posisiAt = email?.indexOf("@") ?? -1;
  const posisiTitik = email?.lastIndexOf(".") ?? -1;
  const emailValid =
    email !== undefined &&
    posisiAt > 0 &&
    posisiAt === email.lastIndexOf("@") &&
    posisiTitik > posisiAt + 1 &&
    posisiTitik < email.length - 1 &&
    !email.includes(" ");

  if (perluNama && !nama) {
    errors.push("Field 'nama' wajib bertipe string dan tidak boleh kosong");
  }
  if (!emailValid) {
    errors.push("Field 'email' wajib bertipe string dengan format email yang valid");
  }
  if (password === undefined || password.length < 8) {
    errors.push("Field 'password' wajib bertipe string minimal 8 karakter");
  }

  if (errors.length > 0 || email === undefined || password === undefined) {
    return { errors, data: undefined };
  }

  return {
    errors: [],
    data: { nama, email, password },
  };
};

export const handleRegister = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { data, errors } = validasiKredensial(req.body, true);
    if (errors.length > 0 || !data?.nama) {
      return res.status(400).json({
        success: false,
        message: "Validasi gagal",
        errors,
      });
    }

    const penggunaBaru = await authService.registerPengguna({
      nama: data.nama,
      email: data.email,
      password: data.password,
    });

    return res.status(201).json({
      success: true,
      message: "Registrasi berhasil",
      data: penggunaBaru,
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return res.status(409).json({
        success: false,
        message: "Email sudah terdaftar",
      });
    }
    next(error);
  }
};

export const handleLogin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { data, errors } = validasiKredensial(req.body, false);
    if (errors.length > 0 || !data) {
      return res.status(400).json({
        success: false,
        message: "Validasi gagal",
        errors,
      });
    }

    const pengguna = await authService.loginPengguna(data.email, data.password);
    if (!pengguna) {
      return res.status(401).json({
        success: false,
        message: "Email atau password tidak sesuai",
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
import type { RequestHandler } from "express";
import { authService } from "../service/auth.service.ts";
import { validationError } from "../errors/app-error.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const handlerRegister: RequestHandler = async (req, res) => {
  if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
    throw validationError(["Body harus berupa objek JSON"]);
  }
  const { nama, nim, email, password, role } = req.body as Record<string, unknown>;
  const errors: string[] = [];
  if (role !== undefined) errors.push("role tidak boleh dikirim pada register publik");
  if (typeof nama !== "string" || nama.trim().length < 2) errors.push("nama minimal 2 karakter");
  if (typeof nim !== "string" || !/^\d{8,15}$/.test(nim.trim())) errors.push("nim wajib 8-15 digit");
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) errors.push("email tidak valid");
  if (typeof password !== "string" || password.length < 8) errors.push("password minimal 8 karakter");
  if (errors.length > 0) throw validationError(errors, "Validasi register gagal");

  const user = await authService.register({
    nama: nama as string,
    nim: nim as string,
    email: email as string,
    password: password as string,
  });
  res.status(201).json({
    success: true,
    message: "Registrasi berhasil",
    data: user,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerLogin: RequestHandler = async (req, res) => {
  if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
    throw validationError(["Body harus berupa objek JSON"]);
  }
  const { email, password } = req.body as Record<string, unknown>;
  const errors: string[] = [];
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) errors.push("email tidak valid");
  if (typeof password !== "string" || password.length === 0) errors.push("password wajib diisi");
  if (errors.length > 0) throw validationError(errors, "Validasi login gagal");

  const result = await authService.login({ email: email as string, password: password as string });
  res.status(200).json({
    success: true,
    message: "Login berhasil",
    data: result,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

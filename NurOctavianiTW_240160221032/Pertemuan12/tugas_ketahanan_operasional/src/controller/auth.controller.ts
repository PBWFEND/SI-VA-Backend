import type { RequestHandler } from "express";
import { authService } from "../service/auth.service.ts";
import { unauthorizedError, validationError } from "../errors/app-error.ts";
import type { RequestDenganKonteks } from "../middleware/request-context.middleware.ts";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NIM_REGEX = /^\d{8,15}$/;
const reqId = (req: unknown): string => (req as RequestDenganKonteks).requestId ?? "-";

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const register: RequestHandler = async (req, res) => {
  if (!isPlainObject(req.body)) {
    throw validationError(["Request body harus berupa objek JSON yang valid"]);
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
    throw validationError(errors, "Data registrasi tidak valid");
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
    requestId: reqId(req),
  });
};

export const login: RequestHandler = async (req, res) => {
  if (!isPlainObject(req.body)) {
    throw validationError(["Request body harus berupa objek JSON yang valid"]);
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
    throw validationError(errors, "Data login tidak valid");
  }

  const hasil = await authService.login(email, password as string);
  if (!hasil) {
    throw unauthorizedError("Email atau password salah");
  }

  return res.status(200).json({
    success: true,
    message: "Login berhasil",
    data: hasil,
    requestId: reqId(req),
  });
};

export const authController = {
  register,
  login,
};

export default authController;

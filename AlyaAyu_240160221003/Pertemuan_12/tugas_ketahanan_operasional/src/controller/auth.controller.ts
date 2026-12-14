import type { RequestHandler } from "express";
import { unauthorizedError, validationError } from "../errors/app-error.ts";
import { autentikasi, buatAkun } from "../service/auth.service.ts";
import { buatToken } from "../service/token.service.ts";

type DataKredensial = {
  nama?: string;
  email: string;
  password: string;
};

export const bacaKredensial = (body: unknown, perluNama: boolean): DataKredensial => {
  const errors: string[] = [];
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError(["Body harus berupa object JSON"], "Validasi gagal");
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

  if (perluNama && !nama) errors.push("nama wajib diisi");
  if (!emailValid) errors.push("email harus memiliki format yang valid");
  if (password === undefined || password.length < 8) {
    errors.push("password wajib berupa string minimal 8 karakter");
  }
  if (perluNama && Object.hasOwn(record, "role")) {
    errors.push("role tidak dapat ditentukan melalui registrasi publik");
  }

  if (errors.length > 0 || email === undefined || password === undefined) {
    throw validationError(errors, "Validasi gagal");
  }

  return {
    ...(perluNama && nama !== undefined ? { nama } : {}),
    email,
    password,
  };
};

export const handlerRegister: RequestHandler = async (request, response) => {
  const data = bacaKredensial(request.body, true);
  if (!data.nama) {
    throw validationError(["nama wajib diisi"], "Validasi gagal");
  }

  const pengguna = await buatAkun({
    nama: data.nama,
    email: data.email,
    password: data.password,
  });
  response.status(201).json({ success: true, message: "Akun berhasil dibuat", data: pengguna });
};

export const handlerLogin: RequestHandler = async (request, response) => {
  const data = bacaKredensial(request.body, false);
  const pengguna = await autentikasi(data.email, data.password);
  if (!pengguna) {
    throw unauthorizedError("Email atau password tidak sesuai");
  }

  const token = buatToken({ sub: pengguna.id, role: pengguna.role });
  response.status(200).json({
    success: true,
    message: "Login berhasil",
    data: { ...pengguna, token },
  });
};

/**
 * Pertemuan 11 — Controller authentication dengan batas panjang ketat & anti mass-assignment.
 */

import type { RequestHandler } from "express";
import { autentikasi, buatAkun } from "../service/auth.service.ts";
import { buatToken } from "../service/token.service.ts";

type DataKredensial = {
  nama?: string;
  nim?: string;
  email: string;
  password: string;
};

const hasControlChars = (val: string) => /[\u0000-\u001f\u007f]/.test(val);

const ambilFieldKonflikUnique = (error: unknown): string | null => {
  if (!(error instanceof Error)) {
    return null;
  }
  const prismaErr = error as Error & { code?: unknown; meta?: { target?: unknown } };
  if (prismaErr.code !== "P2002") {
    return null;
  }

  const target = prismaErr.meta?.target;
  if (Array.isArray(target) && target.includes("nim")) {
    return "nim";
  }
  return "email";
};

const bacaKredensial = (body: unknown, modeRegister: boolean) => {
  const errors: string[] = [];
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { errors: ["Body harus berupa object JSON"], data: undefined };
  }

  const record = body as Record<string, unknown>;

  if (modeRegister && Object.hasOwn(record, "role")) {
    errors.push("role tidak dapat ditentukan melalui registrasi publik");
  }

  const allowedKeys = modeRegister
    ? new Set(["nama", "nim", "email", "password"])
    : new Set(["email", "password"]);
  const unknownKeys = Object.keys(record).filter((k) => !allowedKeys.has(k) && k !== "role");
  if (unknownKeys.length > 0) {
    errors.push(`Field tidak dikenal: ${unknownKeys.join(", ")}`);
  }

  const nama = typeof record.nama === "string" ? record.nama.trim() : undefined;
  const email = typeof record.email === "string" ? record.email.trim().toLowerCase() : undefined;
  const password = typeof record.password === "string" ? record.password : undefined;

  const posisiAt = email?.indexOf("@") ?? -1;
  const posisiTitik = email?.lastIndexOf(".") ?? -1;
  const emailValid =
    email !== undefined &&
    email.length >= 5 &&
    email.length <= 120 &&
    !hasControlChars(email) &&
    posisiAt > 0 &&
    posisiAt === email.lastIndexOf("@") &&
    posisiTitik > posisiAt + 1 &&
    posisiTitik < email.length - 1 &&
    !email.includes(" ");

  if (modeRegister) {
    if (!nama || nama.length < 2 || nama.length > 100 || hasControlChars(nama)) {
      errors.push("nama wajib berupa teks 2 hingga 100 karakter tanpa karakter kontrol");
    }
  }

  let nim: string | undefined;
  if (modeRegister && record.nim !== undefined && record.nim !== null) {
    if (typeof record.nim !== "string" || !/^\d{8,15}$/.test(record.nim.trim())) {
      errors.push("nim harus berupa string angka 8 hingga 15 digit");
    } else {
      nim = record.nim.trim();
    }
  }

  if (!emailValid) {
    errors.push("email harus memiliki format yang valid (maksimal 120 karakter)");
  }

  if (password === undefined || password.length < 8 || password.length > 128) {
    errors.push("password wajib berupa string 8 hingga 128 karakter");
  }

  if (errors.length > 0 || email === undefined || password === undefined) {
    return { errors, data: undefined };
  }

  const data: DataKredensial = {
    ...(modeRegister && nama !== undefined && { nama }),
    ...(modeRegister && nim !== undefined && { nim }),
    email,
    password,
  };
  return { errors, data };
};

export const handlerRegister: RequestHandler = async (request, response, next) => {
  try {
    const { data, errors } = bacaKredensial(request.body, true);
    if (errors.length > 0 || !data?.nama) {
      return response.status(400).json({
        success: false,
        message: "Validasi gagal",
        errors,
      });
    }

    const pengguna = await buatAkun({
      nama: data.nama,
      nim: data.nim ?? null,
      email: data.email,
      password: data.password,
    });

    return response.status(201).json({
      success: true,
      message: "Akun berhasil dibuat",
      data: pengguna,
    });
  } catch (error) {
    const konflikField = ambilFieldKonflikUnique(error);
    if (konflikField !== null) {
      const pesan = konflikField === "nim" ? "NIM sudah terdaftar" : "Email sudah terdaftar";
      return response.status(409).json({
        success: false,
        message: pesan,
      });
    }
    next(error);
  }
};

export const handlerLogin: RequestHandler = async (request, response, next) => {
  try {
    const { data, errors } = bacaKredensial(request.body, false);
    if (errors.length > 0 || !data) {
      return response.status(400).json({
        success: false,
        message: "Validasi gagal",
        errors,
      });
    }

    const pengguna = await autentikasi(data.email, data.password);
    if (!pengguna) {
      return response.status(401).json({
        success: false,
        message: "Email atau password tidak sesuai",
      });
    }

    const token = buatToken({ sub: pengguna.id, role: pengguna.role });
    return response.status(200).json({
      success: true,
      message: "Login berhasil",
      data: { ...pengguna, token },
    });
  } catch (error) {
    next(error);
  }
};


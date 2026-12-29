import { validationError } from "../errors/app-error.ts";
import type { UserRole } from "../services/token.service.ts";

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const NIM_REGEX = /^\d{8,20}$/;
export const VALID_ROLES: readonly UserRole[] = ["ADMIN", "DOSEN", "MAHASISWA"];

export interface RegisterDTO {
  nama: string;
  email: string;
  nim: string;
  password: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

function ensureObject(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw validationError("Request body harus berupa objek JSON yang valid");
  }
  return body as Record<string, unknown>;
}

export function validateRegister(body: unknown): RegisterDTO {
  const data = ensureObject(body);

  if ("role" in data) {
    throw validationError("Field 'role' tidak boleh dikirim pada registrasi publik", {
      field: "role",
    });
  }

  const allowedKeys = new Set(["nama", "email", "nim", "password"]);
  const unknownKeys = Object.keys(data).filter((key) => !allowedKeys.has(key));
  if (unknownKeys.length > 0) {
    throw validationError(`Field tidak dikenal: ${unknownKeys.join(", ")}`, {
      unknownFields: unknownKeys,
    });
  }

  const errors: Record<string, string> = {};
  const { nama, email, nim, password } = data;

  if (typeof nama !== "string" || nama.trim().length < 2 || nama.trim().length > 100) {
    errors["nama"] = "Nama wajib berupa string 2-100 karakter";
  }
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    errors["email"] = "Format email tidak valid";
  }
  if (typeof nim !== "string" || !NIM_REGEX.test(nim.trim())) {
    errors["nim"] = "NIM wajib berupa 8-20 digit angka";
  }
  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    errors["password"] = "Password minimal 8 karakter dan maksimal 128 karakter";
  }

  if (Object.keys(errors).length > 0) {
    throw validationError("Data registrasi tidak valid", errors);
  }

  return {
    nama: (nama as string).trim(),
    email: (email as string).trim().toLowerCase(),
    nim: (nim as string).trim(),
    password: password as string,
  };
}

export function validateLogin(body: unknown): LoginDTO {
  const data = ensureObject(body);
  const allowedKeys = new Set(["email", "password"]);
  const unknownKeys = Object.keys(data).filter((key) => !allowedKeys.has(key));
  if (unknownKeys.length > 0) {
    throw validationError(`Field tidak dikenal: ${unknownKeys.join(", ")}`, {
      unknownFields: unknownKeys,
    });
  }

  const { email, password } = data;
  if (
    typeof email !== "string" ||
    !EMAIL_REGEX.test(email.trim()) ||
    typeof password !== "string" ||
    password.length === 0
  ) {
    throw validationError("Email dan password wajib diisi dengan format yang valid");
  }

  return {
    email: email.trim().toLowerCase(),
    password,
  };
}

export function validateRoleUpdate(body: unknown): UserRole {
  const data = ensureObject(body);
  const { role } = data;
  if (typeof role !== "string" || !(VALID_ROLES as readonly string[]).includes(role)) {
    throw validationError(`Role wajib salah satu dari: ${VALID_ROLES.join(", ")}`, {
      field: "role",
    });
  }
  return role as UserRole;
}

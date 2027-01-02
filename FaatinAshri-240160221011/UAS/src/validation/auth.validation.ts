/**
 * Validasi input autentikasi.
 */

import { validationError } from "../errors/app-error.ts";

export type DataRegister = {
  nama: string;
  email: string;
  password: string;
};

export type DataLogin = {
  email: string;
  password: string;
};

const emailWajar = (email: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const validasiRegister = (body: unknown): DataRegister => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError(["Body harus berupa object JSON"]);
  }
  const r = body as Record<string, unknown>;
  const nama = typeof r.nama === "string" ? r.nama.trim() : "";
  const email = typeof r.email === "string" ? r.email.trim().toLowerCase() : "";
  const password = typeof r.password === "string" ? r.password : "";
  const errors: string[] = [];

  if (nama === "") errors.push("nama wajib diisi");
  else if (nama.length > 100) errors.push("nama maksimal 100 karakter");

  if (email === "") errors.push("email wajib diisi");
  else if (!emailWajar(email)) errors.push("format email tidak valid");
  else if (email.length > 120) errors.push("email maksimal 120 karakter");

  if (password === "") errors.push("password wajib diisi");
  else if (password.length < 6) errors.push("password minimal 6 karakter");
  else if (password.length > 100) errors.push("password maksimal 100 karakter");

  if (errors.length > 0) throw validationError(errors);
  return { nama, email, password };
};

export const validasiLogin = (body: unknown): DataLogin => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError(["Body harus berupa object JSON"]);
  }
  const r = body as Record<string, unknown>;
  const email = typeof r.email === "string" ? r.email.trim().toLowerCase() : "";
  const password = typeof r.password === "string" ? r.password : "";
  const errors: string[] = [];

  if (email === "") errors.push("email wajib diisi");
  if (password === "") errors.push("password wajib diisi");

  if (errors.length > 0) throw validationError(errors);
  return { email, password };
};

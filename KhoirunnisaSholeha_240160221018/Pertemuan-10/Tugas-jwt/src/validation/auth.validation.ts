import { validationError } from "../errors/app-error.ts";
import { cekFieldTidakDikenal, pastikanObjek, validasiTeksWajib } from "./common.validation.ts";

export const ROLE_VALID = ["admin", "pengurus", "staf", "anggota"] as const;
export type RolePengguna = (typeof ROLE_VALID)[number];

export interface RegisterInput {
  nama: string;
  email: string;
  nim?: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NIM_PATTERN = /^\d{8,20}$/;

export const validasiRegister = (data: unknown): RegisterInput => {
  const body = pastikanObjek(data);
  const errors: string[] = [];

  // Role dilarang dipilih melalui register publik guna mencegah privilege escalation.
  if (Object.prototype.hasOwnProperty.call(body, "role")) {
    errors.push("Field 'role' tidak diizinkan pada registrasi publik");
  }

  cekFieldTidakDikenal(body, ["nama", "email", "nim", "password", "role"], errors);

  const nama = validasiTeksWajib(body.nama, "nama", 2, 100, errors);

  let email = "";
  if (typeof body.email !== "string") {
    errors.push("email wajib berupa teks");
  } else {
    email = body.email.trim().toLowerCase();
    if (email.length === 0 || email.length > 150 || !EMAIL_PATTERN.test(email)) {
      errors.push("Format email tidak valid");
    }
  }

  let nim: string | undefined;
  if (body.nim !== undefined && body.nim !== null && body.nim !== "") {
    if (typeof body.nim !== "string" || !NIM_PATTERN.test(body.nim.trim())) {
      errors.push("nim harus berupa 8–20 digit angka");
    } else {
      nim = body.nim.trim();
    }
  }

  let password = "";
  if (typeof body.password !== "string") {
    errors.push("password wajib berupa teks");
  } else if (body.password.length < 8) {
    errors.push("password minimal 8 karakter");
  } else if (body.password.length > 128) {
    errors.push("password maksimal 128 karakter");
  } else {
    password = body.password;
  }

  if (errors.length > 0) {
    throw validationError(errors);
  }

  return nim !== undefined ? { nama, email, nim, password } : { nama, email, password };
};

export const validasiLogin = (data: unknown): LoginInput => {
  const body = pastikanObjek(data);
  const errors: string[] = [];

  cekFieldTidakDikenal(body, ["email", "password"], errors);

  let email = "";
  if (typeof body.email !== "string") {
    errors.push("email wajib berupa teks");
  } else {
    email = body.email.trim().toLowerCase();
    if (email.length === 0 || !EMAIL_PATTERN.test(email)) {
      errors.push("Format email tidak valid");
    }
  }

  let password = "";
  if (typeof body.password !== "string" || body.password.length === 0) {
    errors.push("password wajib diisi");
  } else if (body.password.length > 128) {
    errors.push("password terlalu panjang");
  } else {
    password = body.password;
  }

  if (errors.length > 0) {
    throw validationError(errors);
  }

  return { email, password };
};

export const validasiUbahRole = (data: unknown): RolePengguna => {
  const body = pastikanObjek(data);
  const errors: string[] = [];

  cekFieldTidakDikenal(body, ["role"], errors);

  if (typeof body.role !== "string" || !(ROLE_VALID as readonly string[]).includes(body.role)) {
    errors.push(`role harus salah satu dari: ${ROLE_VALID.join(", ")}`);
  }

  if (errors.length > 0) {
    throw validationError(errors);
  }

  return body.role as RolePengguna;
};

import type { DetailError } from "../validation/buku.validation.js";

export interface Kredensial {
  email: string;
  password: string;
}

type HasilValidasi<T> =
  | { ok: true; data: T }
  | { ok: false; details: DetailError[] };

const KUNCI_AUTH = new Set(["email", "password"]);
const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validasiKredensial = (body: unknown, minPassword: number): HasilValidasi<Kredensial> => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, details: [{ field: "body", message: "Body harus berupa objek JSON" }] };
  }
  const obj = body as Record<string, unknown>;
  const details: DetailError[] = [];

  for (const key of Object.keys(obj)) {
    if (!KUNCI_AUTH.has(key)) {
      details.push({ field: key, message: `Field "${key}" tidak diizinkan` });
    }
  }

  let email = "";
  if (typeof obj.email !== "string") {
    details.push({ field: "email", message: "Email wajib diisi dan berupa teks" });
  } else {
    email = obj.email.trim().toLowerCase();
    if (email.length === 0 || email.length > 254 || !POLA_EMAIL.test(email)) {
      details.push({ field: "email", message: "Format email tidak valid" });
    }
  }

  let password = "";
  if (typeof obj.password !== "string") {
    details.push({ field: "password", message: "Password wajib diisi dan berupa teks" });
  } else {
    password = obj.password;
    if (password.length < minPassword || password.length > 72) {
      details.push({
        field: "password",
        message: `Password harus terdiri dari ${minPassword}-72 karakter`,
      });
    }
  }

  if (details.length > 0) return { ok: false, details };
  return { ok: true, data: { email, password } };
};

export const validasiRegister = (body: unknown) => validasiKredensial(body, 8);
export const validasiLogin = (body: unknown) => validasiKredensial(body, 1);

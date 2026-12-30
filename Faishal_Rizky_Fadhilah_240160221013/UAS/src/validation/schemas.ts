import type { UserRole } from "../services/token.service.ts";

const NIM_PATTERN = /^\d{12}$/;
const VALID_ROLES = new Set<UserRole>(["user", "staf", "admin"]);

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const isValidEmail = (email: string): boolean => {
  const at = email.indexOf("@");
  const dot = email.lastIndexOf(".");
  return at > 0 && at === email.lastIndexOf("@") && dot > at + 1 && dot < email.length - 1 && !email.includes(" ");
};

export const validateRegister = (body: unknown) => {
  if (!isPlainObject(body)) {
    return { details: ["Request body harus berupa objek JSON yang valid"] };
  }
  const details: string[] = [];
  const { nama, email, nim, password, role } = body;

  if (typeof nama !== "string" || nama.trim() === "") {
    details.push("Field 'nama' wajib berupa teks dan tidak boleh kosong");
  }
  const emailNorm = typeof email === "string" ? email.trim().toLowerCase() : undefined;
  if (!emailNorm || !isValidEmail(emailNorm)) {
    details.push("Field 'email' wajib berupa alamat email yang valid");
  }
  const nimNorm = typeof nim === "string" ? nim.trim() : undefined;
  if (!nimNorm || !NIM_PATTERN.test(nimNorm)) {
    details.push("Field 'nim' wajib berupa string tepat 12 digit angka");
  }
  if (typeof password !== "string" || password.length < 8) {
    details.push("Field 'password' wajib berupa teks minimal 8 karakter");
  }
  if (role !== undefined && (typeof role !== "string" || !VALID_ROLES.has(role as UserRole))) {
    details.push("Field 'role' harus salah satu dari: user, staf, admin");
  }

  if (details.length > 0) return { details };
  return {
    details: [],
    data: {
      nama: (nama as string).trim(),
      email: emailNorm as string,
      nim: nimNorm as string,
      password: password as string,
      role: (role as UserRole | undefined) ?? "user",
    },
  };
};

export const validateLogin = (body: unknown) => {
  if (!isPlainObject(body)) {
    return { details: ["Request body harus berupa objek JSON yang valid"] };
  }
  const details: string[] = [];
  const { email, password } = body;

  const emailNorm = typeof email === "string" ? email.trim().toLowerCase() : undefined;
  if (!emailNorm || !isValidEmail(emailNorm)) {
    details.push("Field 'email' wajib berupa alamat email yang valid");
  }
  if (typeof password !== "string" || password.length === 0) {
    details.push("Field 'password' wajib berupa teks dan tidak boleh kosong");
  }

  if (details.length > 0) return { details };
  return {
    details: [],
    data: { email: emailNorm as string, password: password as string },
  };
};

export const validateCreateMahasiswa = (body: unknown) => {
  if (!isPlainObject(body)) {
    return { details: ["Request body harus berupa objek JSON yang valid"] };
  }
  const currentYear = new Date().getFullYear();
  const details: string[] = [];
  const { nim, nama, prodi, angkatan } = body;

  if (typeof nim !== "string" || !NIM_PATTERN.test(nim.trim())) {
    details.push("Field 'nim' wajib berupa string tepat 12 digit angka");
  }
  if (typeof nama !== "string" || nama.trim() === "") {
    details.push("Field 'nama' wajib berupa teks dan tidak boleh kosong");
  }
  if (typeof prodi !== "string" || prodi.trim() === "") {
    details.push("Field 'prodi' wajib berupa teks dan tidak boleh kosong");
  }
  if (
    typeof angkatan !== "number" ||
    !Number.isInteger(angkatan) ||
    angkatan < 2000 ||
    angkatan > currentYear
  ) {
    details.push(`Field 'angkatan' wajib berupa bilangan bulat antara 2000 dan ${currentYear}`);
  }

  if (details.length > 0) return { details };
  return {
    details: [],
    data: {
      nim: (nim as string).trim(),
      nama: (nama as string).trim(),
      prodi: (prodi as string).trim(),
      angkatan: angkatan as number,
    },
  };
};

export const validateUpdateMahasiswa = (body: unknown) => {
  if (!isPlainObject(body)) {
    return { details: ["Request body harus berupa objek JSON yang valid"] };
  }
  if (Object.prototype.hasOwnProperty.call(body, "nim")) {
    return { details: ["Field 'nim' tidak dapat diubah melalui endpoint PATCH"] };
  }
  const currentYear = new Date().getFullYear();
  const allowed = ["nama", "prodi", "angkatan"] as const;
  const provided = allowed.filter((k) => Object.prototype.hasOwnProperty.call(body, k));
  if (provided.length === 0) {
    return { details: ["Isi minimal satu field yang ingin diperbarui (nama, prodi, atau angkatan)"] };
  }

  const details: string[] = [];
  const data: { nama?: string; prodi?: string; angkatan?: number } = {};

  if (Object.prototype.hasOwnProperty.call(body, "nama")) {
    if (typeof body.nama !== "string" || body.nama.trim() === "") {
      details.push("Field 'nama' harus berupa teks dan tidak boleh kosong");
    } else {
      data.nama = body.nama.trim();
    }
  }
  if (Object.prototype.hasOwnProperty.call(body, "prodi")) {
    if (typeof body.prodi !== "string" || body.prodi.trim() === "") {
      details.push("Field 'prodi' harus berupa teks dan tidak boleh kosong");
    } else {
      data.prodi = body.prodi.trim();
    }
  }
  if (Object.prototype.hasOwnProperty.call(body, "angkatan")) {
    if (
      typeof body.angkatan !== "number" ||
      !Number.isInteger(body.angkatan) ||
      body.angkatan < 2000 ||
      body.angkatan > currentYear
    ) {
      details.push(`Field 'angkatan' wajib berupa bilangan bulat antara 2000 dan ${currentYear}`);
    } else {
      data.angkatan = body.angkatan;
    }
  }

  if (details.length > 0) return { details };
  return { details: [], data };
};

export const validateMahasiswaFilter = (query: Record<string, unknown>) => {
  const currentYear = new Date().getFullYear();
  const details: string[] = [];
  const filter: { prodi?: string; angkatan?: number } = {};

  if (query.prodi !== undefined) {
    if (typeof query.prodi !== "string" || query.prodi.trim() === "") {
      details.push("Parameter query 'prodi' harus berupa teks yang tidak kosong");
    } else {
      filter.prodi = query.prodi.trim();
    }
  }
  if (query.angkatan !== undefined) {
    if (typeof query.angkatan !== "string" || !/^\d{4}$/.test(query.angkatan)) {
      details.push("Parameter query 'angkatan' harus berupa tahun 4 digit");
    } else {
      const year = Number(query.angkatan);
      if (year < 2000 || year > currentYear) {
        details.push(`Parameter query 'angkatan' harus antara 2000 dan ${currentYear}`);
      } else {
        filter.angkatan = year;
      }
    }
  }

  if (details.length > 0) return { details };
  return { details: [], data: filter };
};

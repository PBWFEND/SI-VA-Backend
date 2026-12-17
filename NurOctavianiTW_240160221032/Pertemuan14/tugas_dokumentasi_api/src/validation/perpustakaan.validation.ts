import { validationError } from "../errors/app-error.ts";

export const MAX_INT32 = 2_147_483_647;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const NIM_REGEX = /^\d{8,15}$/;

export interface DataBukuValid {
  judul: string;
  penulis: string;
  penerbit?: string;
  tahun: number;
  stok: number;
}

export interface DataBukuUpdateValid {
  judul?: string;
  penulis?: string;
  penerbit?: string;
  tahun?: number;
  stok?: number;
}

export interface FilterBukuValid {
  judul?: string;
  minStok?: number;
}

export interface DataRegisterValid {
  nim: string;
  nama: string;
  email: string;
  password: string;
}

export interface DataLoginValid {
  email: string;
  password: string;
}

export interface DataAnggotaValid {
  nama: string;
  nim: string;
  jurusan: string;
}

export interface DataAnggotaUpdateValid {
  nama?: string;
  nim?: string;
  jurusan?: string;
}

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const parsePositiveIntId = (raw: unknown, label = "ID"): number => {
  if (typeof raw !== "string" || !/^\d+$/.test(raw)) {
    throw validationError([`Parameter ${label} harus berupa bilangan bulat positif`]);
  }
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id <= 0 || id > MAX_INT32) {
    throw validationError([`Parameter ${label} di luar rentang yang diizinkan`]);
  }
  return id;
};

export const validasiFilterBukuQuery = (query: Record<string, unknown>): FilterBukuValid => {
  const errors: string[] = [];
  const hasil: FilterBukuValid = {};

  if (query.judul !== undefined) {
    if (typeof query.judul !== "string" || query.judul.length > 100) {
      errors.push("Query 'judul' harus berupa teks maksimal 100 karakter");
    } else {
      const bersih = query.judul.trim();
      if (bersih.length > 0) {
        hasil.judul = bersih;
      }
    }
  }

  if (query.minStok !== undefined) {
    const raw = query.minStok;
    if (typeof raw !== "string" || raw.trim() === "" || !/^\d+$/.test(raw.trim())) {
      errors.push("Query 'minStok' harus berupa bilangan bulat non-negatif");
    } else {
      const angka = Number(raw.trim());
      if (!Number.isSafeInteger(angka) || angka < 0 || angka > MAX_INT32) {
        errors.push(`Query 'minStok' harus berada antara 0 sampai ${MAX_INT32}`);
      } else {
        hasil.minStok = angka;
      }
    }
  }

  if (errors.length > 0) {
    throw validationError(errors, "Parameter query tidak valid");
  }

  return hasil;
};

export const validasiDataBuku = (raw: unknown): DataBukuValid => {
  if (!isPlainObject(raw)) {
    throw validationError(["Request body harus berupa objek JSON yang valid"]);
  }

  const errors: string[] = [];
  const judul = typeof raw.judul === "string" ? raw.judul.trim() : "";
  if (typeof raw.judul !== "string" || judul.length < 3 || judul.length > 100) {
    errors.push("Field 'judul' wajib berupa teks dengan panjang 3 sampai 100 karakter");
  }

  const penulis = typeof raw.penulis === "string" ? raw.penulis.trim() : "";
  if (typeof raw.penulis !== "string" || penulis.length < 2 || penulis.length > 80) {
    errors.push("Field 'penulis' wajib berupa teks dengan panjang 2 sampai 80 karakter");
  }

  let penerbit: string | undefined;
  if (raw.penerbit !== undefined) {
    const trimmed = typeof raw.penerbit === "string" ? raw.penerbit.trim() : "";
    if (typeof raw.penerbit !== "string" || trimmed.length < 1 || trimmed.length > 80) {
      errors.push("Field 'penerbit' jika diisi harus berupa teks 1 sampai 80 karakter");
    } else {
      penerbit = trimmed;
    }
  }

  const tahun = raw.tahun;
  if (typeof tahun !== "number" || !Number.isInteger(tahun) || tahun < 1000 || tahun > 2100) {
    errors.push("Field 'tahun' harus berupa bilangan bulat antara 1000 sampai 2100");
  }

  const stok = raw.stok;
  if (typeof stok !== "number" || !Number.isSafeInteger(stok) || stok < 0 || stok > MAX_INT32) {
    errors.push(`Field 'stok' harus berupa bilangan bulat antara 0 sampai ${MAX_INT32}`);
  }

  if (errors.length > 0) {
    throw validationError(errors, "Data buku tidak valid");
  }

  return {
    judul,
    penulis,
    ...(penerbit !== undefined ? { penerbit } : {}),
    tahun: tahun as number,
    stok: stok as number,
  };
};

export const validasiUpdateBuku = (raw: unknown): DataBukuUpdateValid => {
  if (!isPlainObject(raw)) {
    throw validationError(["Request body harus berupa objek JSON yang valid"]);
  }

  const allowedFields = ["judul", "penulis", "penerbit", "tahun", "stok"];
  const providedFields = allowedFields.filter((f) =>
    Object.prototype.hasOwnProperty.call(raw, f)
  );
  if (providedFields.length === 0) {
    throw validationError([
      "Isi minimal satu field yang ingin diperbarui (judul, penulis, penerbit, tahun, atau stok)",
    ]);
  }
  const invalidFields = Object.keys(raw).filter((f) => !allowedFields.includes(f));
  if (invalidFields.length > 0) {
    throw validationError([`Field '${invalidFields[0]}' tidak diizinkan`]);
  }

  const errors: string[] = [];
  const updatePayload: DataBukuUpdateValid = {};

  if (Object.prototype.hasOwnProperty.call(raw, "judul")) {
    const judul = typeof raw.judul === "string" ? raw.judul.trim() : "";
    if (typeof raw.judul !== "string" || judul.length < 3 || judul.length > 100) {
      errors.push("Field 'judul' harus berupa teks dengan panjang 3 sampai 100 karakter");
    } else {
      updatePayload.judul = judul;
    }
  }
  if (Object.prototype.hasOwnProperty.call(raw, "penulis")) {
    const penulis = typeof raw.penulis === "string" ? raw.penulis.trim() : "";
    if (typeof raw.penulis !== "string" || penulis.length < 2 || penulis.length > 80) {
      errors.push("Field 'penulis' harus berupa teks dengan panjang 2 sampai 80 karakter");
    } else {
      updatePayload.penulis = penulis;
    }
  }
  if (Object.prototype.hasOwnProperty.call(raw, "penerbit")) {
    const penerbit = typeof raw.penerbit === "string" ? raw.penerbit.trim() : "";
    if (typeof raw.penerbit !== "string" || penerbit.length < 1 || penerbit.length > 80) {
      errors.push("Field 'penerbit' harus berupa teks dengan panjang 1 sampai 80 karakter");
    } else {
      updatePayload.penerbit = penerbit;
    }
  }
  if (Object.prototype.hasOwnProperty.call(raw, "tahun")) {
    if (
      typeof raw.tahun !== "number" ||
      !Number.isInteger(raw.tahun) ||
      raw.tahun < 1000 ||
      raw.tahun > 2100
    ) {
      errors.push("Field 'tahun' harus berupa bilangan bulat antara 1000 sampai 2100");
    } else {
      updatePayload.tahun = raw.tahun;
    }
  }
  if (Object.prototype.hasOwnProperty.call(raw, "stok")) {
    if (
      typeof raw.stok !== "number" ||
      !Number.isSafeInteger(raw.stok) ||
      raw.stok < 0 ||
      raw.stok > MAX_INT32
    ) {
      errors.push(`Field 'stok' harus berupa bilangan bulat antara 0 sampai ${MAX_INT32}`);
    } else {
      updatePayload.stok = raw.stok;
    }
  }

  if (errors.length > 0) {
    throw validationError(errors, "Data pembaruan buku tidak valid");
  }

  return updatePayload;
};

export const validasiRegister = (raw: unknown): DataRegisterValid => {
  if (!isPlainObject(raw)) {
    throw validationError(["Request body harus berupa objek JSON yang valid"]);
  }

  const errors: string[] = [];
  if (Object.prototype.hasOwnProperty.call(raw, "role")) {
    errors.push("Field 'role' tidak dapat ditentukan melalui registrasi publik");
  }

  const nim = typeof raw.nim === "string" ? raw.nim.trim() : "";
  if (typeof raw.nim !== "string" || !NIM_REGEX.test(nim)) {
    errors.push("Field 'nim' harus berupa string berisi 8 sampai 15 digit angka");
  }

  const nama = typeof raw.nama === "string" ? raw.nama.trim() : "";
  if (typeof raw.nama !== "string" || nama.length < 2 || nama.length > 100) {
    errors.push("Field 'nama' harus berupa teks dengan panjang 2 sampai 100 karakter");
  }

  const email = typeof raw.email === "string" ? raw.email.trim().toLowerCase() : "";
  if (typeof raw.email !== "string" || !EMAIL_REGEX.test(email) || email.length > 120) {
    errors.push("Field 'email' harus berupa alamat email yang valid");
  }

  const password = raw.password;
  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    errors.push("Field 'password' harus berupa teks dengan panjang 8 sampai 128 karakter");
  }

  if (errors.length > 0) {
    throw validationError(errors, "Data registrasi tidak valid");
  }

  return { nim, nama, email, password: password as string };
};

export const validasiLogin = (raw: unknown): DataLoginValid => {
  if (!isPlainObject(raw)) {
    throw validationError(["Request body harus berupa objek JSON yang valid"]);
  }

  const errors: string[] = [];
  const email = typeof raw.email === "string" ? raw.email.trim().toLowerCase() : "";
  if (typeof raw.email !== "string" || !EMAIL_REGEX.test(email)) {
    errors.push("Field 'email' harus berupa alamat email yang valid");
  }

  const password = raw.password;
  if (typeof password !== "string" || password.length === 0 || password.length > 128) {
    errors.push("Field 'password' wajib diisi dan berupa teks");
  }

  if (errors.length > 0) {
    throw validationError(errors, "Data login tidak valid");
  }

  return { email, password: password as string };
};

export const validasiDataAnggota = (raw: unknown): DataAnggotaValid => {
  if (!isPlainObject(raw)) {
    throw validationError(["Body harus berupa object JSON"]);
  }

  const allowed = ["nama", "nim", "jurusan"];
  const invalid = Object.keys(raw).filter((k) => !allowed.includes(k));
  if (invalid.length > 0) {
    throw validationError([`Field '${invalid[0]}' tidak diizinkan`]);
  }

  const errors: string[] = [];
  const nama = typeof raw.nama === "string" ? raw.nama.trim() : "";
  if (typeof raw.nama !== "string" || nama.length < 2 || nama.length > 100) {
    errors.push("Field 'nama' harus memiliki panjang 2 sampai 100 karakter");
  }

  const nim = typeof raw.nim === "string" ? raw.nim.trim() : "";
  if (typeof raw.nim !== "string" || !NIM_REGEX.test(nim)) {
    errors.push("Field 'nim' harus berisi 8 sampai 15 digit angka");
  }

  const jurusan = typeof raw.jurusan === "string" ? raw.jurusan.trim() : "";
  if (typeof raw.jurusan !== "string" || jurusan.length < 2 || jurusan.length > 80) {
    errors.push("Field 'jurusan' harus memiliki panjang 2 sampai 80 karakter");
  }

  if (errors.length > 0) {
    throw validationError(errors, "Data anggota tidak valid");
  }

  return { nama, nim, jurusan };
};

export const validasiUpdateAnggota = (raw: unknown): DataAnggotaUpdateValid => {
  if (!isPlainObject(raw)) {
    throw validationError(["Body harus berupa object JSON"]);
  }

  const allowed = ["nama", "nim", "jurusan"];
  const keys = Object.keys(raw);
  if (keys.length === 0) {
    throw validationError(["Data tidak boleh kosong"]);
  }
  const invalid = keys.find((k) => !allowed.includes(k));
  if (invalid) {
    throw validationError([`Field '${invalid}' tidak diizinkan`]);
  }

  const errors: string[] = [];
  const result: DataAnggotaUpdateValid = {};

  if (Object.prototype.hasOwnProperty.call(raw, "nama")) {
    const nama = typeof raw.nama === "string" ? raw.nama.trim() : "";
    if (typeof raw.nama !== "string" || nama.length < 2 || nama.length > 100) {
      errors.push("Field 'nama' harus memiliki panjang 2 sampai 100 karakter");
    } else {
      result.nama = nama;
    }
  }
  if (Object.prototype.hasOwnProperty.call(raw, "nim")) {
    const nim = typeof raw.nim === "string" ? raw.nim.trim() : "";
    if (typeof raw.nim !== "string" || !NIM_REGEX.test(nim)) {
      errors.push("Field 'nim' harus berisi 8 sampai 15 digit angka");
    } else {
      result.nim = nim;
    }
  }
  if (Object.prototype.hasOwnProperty.call(raw, "jurusan")) {
    const jurusan = typeof raw.jurusan === "string" ? raw.jurusan.trim() : "";
    if (typeof raw.jurusan !== "string" || jurusan.length < 2 || jurusan.length > 80) {
      errors.push("Field 'jurusan' harus memiliki panjang 2 sampai 80 karakter");
    } else {
      result.jurusan = jurusan;
    }
  }

  if (errors.length > 0) {
    throw validationError(errors, "Data pembaruan anggota tidak valid");
  }

  return result;
};

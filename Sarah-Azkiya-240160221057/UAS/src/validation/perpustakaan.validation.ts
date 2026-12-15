import { validationError } from "../errors/app-error.ts";

const MAX_INT_32 = 2_147_483_647;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NIM_REGEX = /^\d{8,15}$/;
const ISBN_REGEX = /^[0-9Xx-]{10,20}$/;

export interface BukuBaruInput {
  isbn: string;
  judul: string;
  penulis: string;
  penerbit?: string;
  tahun: number;
  stok: number;
}

export interface BukuFilterInput {
  judul?: string;
  penulis?: string;
  minStok?: number;
}

export interface AnggotaBaruInput {
  nim: string;
  nama: string;
  jurusan: string;
  email: string;
}

export interface PeminjamanBaruInput {
  bukuId: number;
  anggotaId: number;
  jumlah: number;
  lamaHari: number;
}

export function bacaId(raw: unknown): number {
  if (typeof raw !== "string" || !/^\d+$/.test(raw)) {
    throw validationError(["Parameter id harus berupa bilangan bulat positif"]);
  }
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id < 1 || id > MAX_INT_32) {
    throw validationError(["Parameter id di luar rentang bilangan bulat valid"]);
  }
  return id;
}

function pastikanObjek(input: unknown): Record<string, unknown> {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw validationError(["Body request harus berupa objek JSON"]);
  }
  return input as Record<string, unknown>;
}

export function validasiBukuBaru(input: unknown): BukuBaruInput {
  const record = pastikanObjek(input);
  const errors: string[] = [];

  const isbn = typeof record.isbn === "string" ? record.isbn.trim() : "";
  if (typeof record.isbn !== "string" || !ISBN_REGEX.test(isbn)) {
    errors.push("isbn wajib berupa string 10-20 karakter angka/tanda hubung");
  }

  const judul = typeof record.judul === "string" ? record.judul.trim() : "";
  if (typeof record.judul !== "string" || judul.length < 2 || judul.length > 100) {
    errors.push("judul wajib berupa teks 2-100 karakter");
  }

  const penulis = typeof record.penulis === "string" ? record.penulis.trim() : "";
  if (typeof record.penulis !== "string" || penulis.length < 2 || penulis.length > 80) {
    errors.push("penulis wajib berupa teks 2-80 karakter");
  }

  let penerbit: string | undefined;
  if (record.penerbit !== undefined && record.penerbit !== null) {
    if (typeof record.penerbit !== "string" || record.penerbit.trim().length > 80) {
      errors.push("penerbit maksimal 80 karakter");
    } else if (record.penerbit.trim().length > 0) {
      penerbit = record.penerbit.trim();
    }
  }

  let tahun = 2024;
  if (record.tahun !== undefined) {
    if (
      typeof record.tahun !== "number" ||
      !Number.isSafeInteger(record.tahun) ||
      record.tahun < 1000 ||
      record.tahun > 2100
    ) {
      errors.push("tahun harus bilangan bulat antara 1000 dan 2100");
    } else {
      tahun = record.tahun;
    }
  }

  let stok = 0;
  if (record.stok !== undefined) {
    if (
      typeof record.stok !== "number" ||
      !Number.isSafeInteger(record.stok) ||
      record.stok < 0 ||
      record.stok > MAX_INT_32
    ) {
      errors.push("stok harus bilangan bulat non-negatif");
    } else {
      stok = record.stok;
    }
  }

  if (errors.length > 0) throw validationError(errors, "Validasi buku gagal");

  return {
    isbn,
    judul,
    penulis,
    ...(penerbit !== undefined ? { penerbit } : {}),
    tahun,
    stok,
  };
}

export function validasiBukuUpdate(input: unknown): Partial<BukuBaruInput> {
  const body = pastikanObjek(input);
  if (Object.keys(body).length === 0) {
    throw validationError(["Minimal satu field harus dikirim untuk pembaruan"]);
  }
  if ("id" in body) {
    throw validationError(["Field id tidak boleh diubah"]);
  }

  const errors: string[] = [];
  const data: Partial<BukuBaruInput> = {};

  if (body.isbn !== undefined) {
    if (typeof body.isbn !== "string" || !ISBN_REGEX.test(body.isbn.trim())) {
      errors.push("isbn harus berupa string 10-20 karakter angka/tanda hubung");
    } else {
      data.isbn = body.isbn.trim();
    }
  }
  if (body.judul !== undefined) {
    if (typeof body.judul !== "string" || body.judul.trim().length < 2 || body.judul.trim().length > 100) {
      errors.push("judul harus berupa teks 2-100 karakter");
    } else {
      data.judul = body.judul.trim();
    }
  }
  if (body.penulis !== undefined) {
    if (typeof body.penulis !== "string" || body.penulis.trim().length < 2 || body.penulis.trim().length > 80) {
      errors.push("penulis harus berupa teks 2-80 karakter");
    } else {
      data.penulis = body.penulis.trim();
    }
  }
  if (body.penerbit !== undefined && body.penerbit !== null) {
    if (typeof body.penerbit !== "string" || body.penerbit.trim().length > 80) {
      errors.push("penerbit maksimal 80 karakter");
    } else {
      data.penerbit = body.penerbit.trim();
    }
  }
  if (body.tahun !== undefined) {
    if (
      typeof body.tahun !== "number" ||
      !Number.isSafeInteger(body.tahun) ||
      body.tahun < 1000 ||
      body.tahun > 2100
    ) {
      errors.push("tahun harus bilangan bulat antara 1000 dan 2100");
    } else {
      data.tahun = body.tahun;
    }
  }
  if (body.stok !== undefined) {
    if (
      typeof body.stok !== "number" ||
      !Number.isSafeInteger(body.stok) ||
      body.stok < 0 ||
      body.stok > MAX_INT_32
    ) {
      errors.push("stok harus bilangan bulat non-negatif");
    } else {
      data.stok = body.stok;
    }
  }

  if (errors.length > 0 || Object.keys(data).length === 0) {
    throw validationError(errors.length > 0 ? errors : ["Tidak ada field valid"]);
  }
  return data;
}

export function validasiFilterBuku(query: Record<string, unknown>): BukuFilterInput {
  const errors: string[] = [];
  const hasil: BukuFilterInput = {};

  if (query.judul !== undefined) {
    if (typeof query.judul !== "string" || query.judul.trim() === "") {
      errors.push("Query judul harus berupa teks non-kosong");
    } else {
      hasil.judul = query.judul.trim();
    }
  }
  if (query.penulis !== undefined) {
    if (typeof query.penulis !== "string" || query.penulis.trim() === "") {
      errors.push("Query penulis harus berupa teks non-kosong");
    } else {
      hasil.penulis = query.penulis.trim();
    }
  }
  if (query.minStok !== undefined) {
    if (typeof query.minStok !== "string" || !/^\d+$/.test(query.minStok)) {
      errors.push("Query minStok harus berupa bilangan bulat non-negatif");
    } else {
      const angka = Number(query.minStok);
      if (!Number.isSafeInteger(angka) || angka < 0 || angka > MAX_INT_32) {
        errors.push("Query minStok di luar rentang database");
      } else {
        hasil.minStok = angka;
      }
    }
  }

  if (errors.length > 0) throw validationError(errors, "Parameter query tidak valid");
  return hasil;
}

export function validasiAnggotaBaru(input: unknown): AnggotaBaruInput {
  const record = pastikanObjek(input);
  const errors: string[] = [];

  const nim = typeof record.nim === "string" ? record.nim.trim() : "";
  if (typeof record.nim !== "string" || !NIM_REGEX.test(nim)) {
    errors.push("nim wajib berupa 8-15 digit angka");
  }
  const nama = typeof record.nama === "string" ? record.nama.trim() : "";
  if (typeof record.nama !== "string" || nama.length < 2 || nama.length > 80) {
    errors.push("nama wajib berupa teks 2-80 karakter");
  }
  const jurusan = typeof record.jurusan === "string" ? record.jurusan.trim() : "";
  if (typeof record.jurusan !== "string" || jurusan.length < 2 || jurusan.length > 80) {
    errors.push("jurusan wajib berupa teks 2-80 karakter");
  }
  const email = typeof record.email === "string" ? record.email.trim().toLowerCase() : "";
  if (typeof record.email !== "string" || !EMAIL_REGEX.test(email)) {
    errors.push("email anggota wajib valid");
  }

  if (errors.length > 0) throw validationError(errors, "Validasi anggota gagal");
  return { nim, nama, jurusan, email };
}

export function validasiRegister(input: unknown) {
  const record = pastikanObjek(input);
  const errors: string[] = [];

  if ("role" in record && record.role !== undefined) {
    errors.push("Field role tidak diperbolehkan pada registrasi publik");
  }
  const nama = typeof record.nama === "string" ? record.nama.trim() : "";
  if (typeof record.nama !== "string" || nama.length < 2 || nama.length > 80) {
    errors.push("nama wajib berupa teks 2-80 karakter");
  }
  const nim = typeof record.nim === "string" ? record.nim.trim() : "";
  if (typeof record.nim !== "string" || !NIM_REGEX.test(nim)) {
    errors.push("nim wajib berupa 8-15 digit angka");
  }
  const email = typeof record.email === "string" ? record.email.trim().toLowerCase() : "";
  if (typeof record.email !== "string" || !EMAIL_REGEX.test(email)) {
    errors.push("email wajib berformat valid");
  }
  const password = typeof record.password === "string" ? record.password : "";
  if (typeof record.password !== "string" || password.length < 8 || password.length > 72) {
    errors.push("password wajib minimal 8 karakter");
  }

  if (errors.length > 0) throw validationError(errors, "Validasi registrasi gagal");
  return { nama, nim, email, password };
}

export function validasiLogin(input: unknown) {
  const record = pastikanObjek(input);
  const errors: string[] = [];

  const email = typeof record.email === "string" ? record.email.trim().toLowerCase() : "";
  if (typeof record.email !== "string" || !EMAIL_REGEX.test(email)) {
    errors.push("email wajib valid");
  }
  const password = typeof record.password === "string" ? record.password : "";
  if (typeof record.password !== "string" || password.length === 0) {
    errors.push("password wajib diisi");
  }

  if (errors.length > 0) throw validationError(errors, "Validasi login gagal");
  return { email, password };
}

export function validasiPeminjaman(input: unknown): PeminjamanBaruInput {
  const record = pastikanObjek(input);
  const errors: string[] = [];

  if (
    typeof record.bukuId !== "number" ||
    !Number.isSafeInteger(record.bukuId) ||
    record.bukuId < 1
  ) {
    errors.push("bukuId wajib berupa bilangan bulat positif");
  }
  if (
    typeof record.anggotaId !== "number" ||
    !Number.isSafeInteger(record.anggotaId) ||
    record.anggotaId < 1
  ) {
    errors.push("anggotaId wajib berupa bilangan bulat positif");
  }

  let jumlah = 1;
  if (record.jumlah !== undefined) {
    if (
      typeof record.jumlah !== "number" ||
      !Number.isSafeInteger(record.jumlah) ||
      record.jumlah < 1 ||
      record.jumlah > 10
    ) {
      errors.push("jumlah pinjam harus bilangan bulat antara 1 dan 10");
    } else {
      jumlah = record.jumlah;
    }
  }

  let lamaHari = 7;
  if (record.lamaHari !== undefined) {
    if (
      typeof record.lamaHari !== "number" ||
      !Number.isSafeInteger(record.lamaHari) ||
      record.lamaHari < 1 ||
      record.lamaHari > 30
    ) {
      errors.push("lamaHari harus bilangan bulat antara 1 dan 30 hari");
    } else {
      lamaHari = record.lamaHari;
    }
  }

  if (errors.length > 0) throw validationError(errors, "Validasi peminjaman gagal");

  return {
    bukuId: record.bukuId as number,
    anggotaId: record.anggotaId as number,
    jumlah,
    lamaHari,
  };
}

import { validationError } from "../errors/app-error.ts";
import type { CreateBukuDTO, UpdateBukuDTO } from "../service/buku.service.ts";

const hitungCheckDigitIsbn13 = (duabelasDigit: string): number => {
  let jumlah = 0;
  for (let i = 0; i < 12; i += 1) {
    const bobot = i % 2 === 0 ? 1 : 3;
    jumlah += Number(duabelasDigit[i]) * bobot;
  }
  return (10 - (jumlah % 10)) % 10;
};

/**
 * Menormalisasi input ISBN (menghapus tanda hubung dan spasi), memvalidasi
 * checksum ISBN-13 (atau mengonversi ISBN-10 valid ke bentuk ISBN-13).
 */
export const normalisasiDanValidasiIsbn = (nilai: unknown): string | null => {
  if (typeof nilai !== "string") return null;
  const bersih = nilai.replace(/[-\s]/g, "").toUpperCase();
  if (bersih === "") return null;

  if (/^97[89]\d{10}$/.test(bersih)) {
    const expected = hitungCheckDigitIsbn13(bersih.slice(0, 12));
    return Number(bersih[12]) === expected ? bersih : null;
  }

  if (/^\d{9}[\dX]$/.test(bersih)) {
    let jumlah = 0;
    for (let i = 0; i < 9; i += 1) {
      jumlah += Number(bersih[i]) * (10 - i);
    }
    const check = bersih[9] === "X" ? 10 : Number(bersih[9]);
    if ((jumlah + check) % 11 !== 0) {
      return null;
    }
    const prefix12 = `978${bersih.slice(0, 9)}`;
    return `${prefix12}${hitungCheckDigitIsbn13(prefix12)}`;
  }

  return null;
};

export const bacaIdBuku = (idMentah: unknown): number => {
  if (typeof idMentah !== "string" || !/^\d+$/.test(idMentah)) {
    throw validationError(["Parameter ID buku harus berupa angka positif"]);
  }
  const id = Number(idMentah);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw validationError(["Parameter ID buku harus berupa angka positif"]);
  }
  return id;
};

export const validasiCreateBuku = (body: unknown): CreateBukuDTO => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError(["Request body harus berupa objek JSON yang valid"]);
  }

  const record = body as Record<string, unknown>;
  const errors: string[] = [];
  const isbnMentah = record.isbn;
  const isbnNormal = normalisasiDanValidasiIsbn(isbnMentah);
  const judul = typeof record.judul === "string" ? record.judul.trim() : "";
  const penulis = typeof record.penulis === "string" ? record.penulis.trim() : "";
  const tahun = record.tahun;
  const stok = record.stok;

  if (typeof isbnMentah !== "string" || isbnMentah.trim() === "") {
    errors.push("Field 'isbn' wajib diisi dan tidak boleh kosong");
  } else if (isbnNormal === null) {
    errors.push("Field 'isbn' harus berupa ISBN-13 atau ISBN-10 yang valid beserta checksum-nya");
  }
  if (judul === "") {
    errors.push("Field 'judul' wajib diisi dan tidak boleh kosong");
  } else if (judul.length > 100) {
    errors.push("Field 'judul' maksimal 100 karakter");
  }
  if (penulis === "") errors.push("Field 'penulis' wajib diisi dan tidak boleh kosong");
  if (typeof tahun !== "number" || !Number.isInteger(tahun) || tahun < 1000 || tahun > 2100) {
    errors.push("Field 'tahun' harus berupa angka antara 1000 sampai 2100");
  }
  if (typeof stok !== "number" || !Number.isSafeInteger(stok) || stok < 0 || stok > 2_147_483_647) {
    errors.push("Field 'stok' harus berupa angka bulat non-negatif");
  }

  if (errors.length > 0 || isbnNormal === null) {
    throw validationError(errors);
  }

  return { isbn: isbnNormal, judul, penulis, tahun: tahun as number, stok: stok as number };
};

export const validasiUpdateBuku = (body: unknown): UpdateBukuDTO => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError(["Request body harus berupa objek JSON yang valid"]);
  }

  const record = body as Record<string, unknown>;
  if (Object.hasOwn(record, "id")) {
    throw validationError(["Field 'id' tidak dapat diubah melalui endpoint PATCH"]);
  }

  const allowedFields = ["isbn", "judul", "penulis", "tahun", "stok"];
  const keys = Object.keys(record);
  if (keys.length === 0) {
    throw validationError(["Isi minimal satu field yang ingin diperbarui (isbn, judul, penulis, tahun, atau stok)"]);
  }

  const invalid = keys.filter((field) => !allowedFields.includes(field));
  if (invalid.length > 0) {
    throw validationError([`Field '${invalid[0]}' tidak diizinkan`]);
  }

  const errors: string[] = [];
  const payload: UpdateBukuDTO = {};

  if (Object.hasOwn(record, "isbn")) {
    const isbnNormal = normalisasiDanValidasiIsbn(record.isbn);
    if (isbnNormal === null) {
      errors.push("Field 'isbn' harus berupa ISBN-13 atau ISBN-10 yang valid beserta checksum-nya");
    } else {
      payload.isbn = isbnNormal;
    }
  }

  if (Object.hasOwn(record, "judul")) {
    if (typeof record.judul !== "string" || record.judul.trim() === "") {
      errors.push("Field 'judul' harus berupa teks dan tidak boleh kosong");
    } else if (record.judul.trim().length > 100) {
      errors.push("Field 'judul' maksimal 100 karakter");
    } else {
      payload.judul = record.judul.trim();
    }
  }

  if (Object.hasOwn(record, "penulis")) {
    if (typeof record.penulis !== "string" || record.penulis.trim() === "") {
      errors.push("Field 'penulis' harus berupa teks dan tidak boleh kosong");
    } else {
      payload.penulis = record.penulis.trim();
    }
  }

  if (Object.hasOwn(record, "tahun")) {
    const t = record.tahun;
    if (typeof t !== "number" || !Number.isInteger(t) || t < 1000 || t > 2100) {
      errors.push("Field 'tahun' harus berupa angka antara 1000 sampai 2100");
    } else {
      payload.tahun = t;
    }
  }

  if (Object.hasOwn(record, "stok")) {
    const s = record.stok;
    if (typeof s !== "number" || !Number.isSafeInteger(s) || s < 0 || s > 2_147_483_647) {
      errors.push("Field 'stok' harus berupa angka bulat non-negatif");
    } else {
      payload.stok = s;
    }
  }

  if (errors.length > 0) {
    throw validationError(errors);
  }

  return payload;
};

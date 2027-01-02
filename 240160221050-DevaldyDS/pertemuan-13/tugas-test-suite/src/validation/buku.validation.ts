import { validationError } from "../errors/app-error.js";

export const MAX_INT32 = 2_147_483_647;

export interface DetailValidasi {
  field: string;
  message: string;
}

export interface DataBukuBersih {
  judul: string;
  penulis: string;
  tahun: number;
  stok?: number;
}

export interface DataUpdateBukuBersih {
  judul?: string;
  penulis?: string;
  tahun?: number;
  stok?: number;
}

export interface FilterBukuBersih {
  minStok?: number;
}

const ALLOWED_BUKU_FIELDS = ["judul", "penulis", "tahun", "stok"];

const isObjectJson = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const validasiFieldJudul = (
  value: unknown,
  details: DetailValidasi[],
): string | undefined => {
  if (typeof value !== "string") {
    details.push({ field: "judul", message: "Judul harus berupa teks" });
    return undefined;
  }

  const trimmed = value.trim();
  if (trimmed.length < 3 || trimmed.length > 150) {
    details.push({
      field: "judul",
      message: "Judul harus terdiri dari 3-150 karakter",
    });
    return undefined;
  }

  return trimmed;
};

const validasiFieldPenulis = (
  value: unknown,
  details: DetailValidasi[],
): string | undefined => {
  if (typeof value !== "string") {
    details.push({ field: "penulis", message: "Penulis harus berupa teks" });
    return undefined;
  }

  const trimmed = value.trim();
  if (trimmed.length < 3 || trimmed.length > 100) {
    details.push({
      field: "penulis",
      message: "Penulis harus terdiri dari 3-100 karakter",
    });
    return undefined;
  }

  return trimmed;
};

const validasiFieldTahun = (
  value: unknown,
  details: DetailValidasi[],
): number | undefined => {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 1000 ||
    value > 2100
  ) {
    details.push({
      field: "tahun",
      message: "Tahun harus berupa integer antara 1000-2100",
    });
    return undefined;
  }

  return value;
};

const validasiFieldStok = (
  value: unknown,
  details: DetailValidasi[],
): number | undefined => {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 0 ||
    value > MAX_INT32
  ) {
    details.push({
      field: "stok",
      message: `Stok harus berupa integer antara 0-${MAX_INT32}`,
    });
    return undefined;
  }

  return value;
};

export const validasiIdBuku = (rawId: unknown): number => {
  if (typeof rawId !== "string" || !/^[1-9]\d*$/.test(rawId)) {
    throw validationError(
      [{ field: "id", message: "ID harus berupa bilangan bulat positif" }],
      "Validasi input gagal",
    );
  }

  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id > MAX_INT32) {
    throw validationError(
      [{ field: "id", message: `ID melebihi batas maksimum (${MAX_INT32})` }],
      "Validasi input gagal",
    );
  }

  return id;
};

export const validasiFilterBuku = (rawQuery: unknown): FilterBukuBersih => {
  if (!isObjectJson(rawQuery) || rawQuery.minStok === undefined) {
    return {};
  }

  const mentah = rawQuery.minStok;
  if (typeof mentah !== "string") {
    throw validationError(
      [{ field: "minStok", message: "minStok harus berupa satu nilai angka" }],
      "Validasi input gagal",
    );
  }

  if (!/^\d+$/.test(mentah)) {
    throw validationError(
      [
        {
          field: "minStok",
          message: "minStok harus berupa bilangan bulat minimal 0",
        },
      ],
      "Validasi input gagal",
    );
  }

  const angka = Number(mentah);
  if (!Number.isSafeInteger(angka) || angka > MAX_INT32) {
    throw validationError(
      [
        {
          field: "minStok",
          message: `minStok melebihi batas maksimum (${MAX_INT32})`,
        },
      ],
      "Validasi input gagal",
    );
  }

  return { minStok: angka };
};

export const validasiDataBuku = (rawBody: unknown): DataBukuBersih => {
  if (!isObjectJson(rawBody)) {
    throw validationError(
      [{ field: "body", message: "Body harus berupa object JSON" }],
      "Validasi input gagal",
    );
  }

  const details: DetailValidasi[] = [];
  const unknownFields = Object.keys(rawBody).filter(
    (key) => !ALLOWED_BUKU_FIELDS.includes(key),
  );
  if (unknownFields.length > 0) {
    details.push({
      field: "body",
      message: `Field tidak diizinkan: ${unknownFields.join(", ")}`,
    });
  }

  const judul = validasiFieldJudul(rawBody.judul, details);
  const penulis = validasiFieldPenulis(rawBody.penulis, details);
  const tahun = validasiFieldTahun(rawBody.tahun, details);
  const stok =
    rawBody.stok !== undefined
      ? validasiFieldStok(rawBody.stok, details)
      : undefined;

  if (details.length > 0) {
    throw validationError(details, "Validasi input gagal");
  }

  return {
    judul: judul as string,
    penulis: penulis as string,
    tahun: tahun as number,
    ...(stok !== undefined ? { stok } : {}),
  };
};

export const validasiUpdateBuku = (rawBody: unknown): DataUpdateBukuBersih => {
  if (!isObjectJson(rawBody)) {
    throw validationError(
      [{ field: "body", message: "Body harus berupa object JSON" }],
      "Validasi input gagal",
    );
  }

  const keys = Object.keys(rawBody);
  if (keys.length === 0) {
    throw validationError(
      [{ field: "body", message: "Minimal satu field harus dikirim" }],
      "Validasi input gagal",
    );
  }

  const details: DetailValidasi[] = [];
  const unknownFields = keys.filter(
    (key) => !ALLOWED_BUKU_FIELDS.includes(key),
  );
  if (unknownFields.length > 0) {
    details.push({
      field: "body",
      message: `Field tidak diizinkan: ${unknownFields.join(", ")}`,
    });
  }

  const hasil: DataUpdateBukuBersih = {};
  if ("judul" in rawBody && rawBody.judul !== undefined) {
    const judul = validasiFieldJudul(rawBody.judul, details);
    if (judul !== undefined) hasil.judul = judul;
  }
  if ("penulis" in rawBody && rawBody.penulis !== undefined) {
    const penulis = validasiFieldPenulis(rawBody.penulis, details);
    if (penulis !== undefined) hasil.penulis = penulis;
  }
  if ("tahun" in rawBody && rawBody.tahun !== undefined) {
    const tahun = validasiFieldTahun(rawBody.tahun, details);
    if (tahun !== undefined) hasil.tahun = tahun;
  }
  if ("stok" in rawBody && rawBody.stok !== undefined) {
    const stok = validasiFieldStok(rawBody.stok, details);
    if (stok !== undefined) hasil.stok = stok;
  }

  if (details.length > 0) {
    throw validationError(details, "Validasi input gagal");
  }

  if (Object.keys(hasil).length === 0) {
    throw validationError(
      [{ field: "body", message: "Minimal satu field harus dikirim" }],
      "Validasi input gagal",
    );
  }

  return hasil;
};

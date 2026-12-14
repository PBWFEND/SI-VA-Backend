import { validationError } from "../errors/app-error.ts";

export const bacaIdAnggota = (id: unknown): number => {
  if (typeof id !== "string" || !/^\d+$/.test(id) || Number(id) <= 0) {
    throw validationError(["ID anggota tidak valid"]);
  }
  return Number(id);
};

export type ValidasiAnggotaHasil = {
  nama?: string;
  nim?: string;
  jurusan?: string;
  penggunaId?: number | null;
};

export const validasiAnggota = (data: unknown, partial = false): ValidasiAnggotaHasil => {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    throw validationError(["Body harus berupa object JSON"]);
  }

  const body = data as Record<string, unknown>;
  const fieldWajib = ["nama", "nim", "jurusan"];
  const fieldDiizinkan = [...fieldWajib, "penggunaId"];
  const fieldDikirim = Object.keys(body);

  if (fieldDikirim.length === 0) {
    throw validationError(["Data tidak boleh kosong"]);
  }

  const fieldTidakDikenal = fieldDikirim.find((field) => !fieldDiizinkan.includes(field));
  if (fieldTidakDikenal) {
    throw validationError([`Field '${fieldTidakDikenal}' tidak diizinkan`]);
  }

  const errors: string[] = [];
  for (const field of fieldDikirim) {
    if (field === "penggunaId") {
      const val = body.penggunaId;
      if (val !== null && (typeof val !== "number" || !Number.isSafeInteger(val) || val <= 0)) {
        errors.push("Field 'penggunaId' harus berupa ID bilangan bulat positif atau null");
      }
      continue;
    }
    if (typeof body[field] !== "string" || (body[field] as string).trim() === "") {
      errors.push(`Field '${field}' harus berupa teks dan tidak boleh kosong`);
    }
  }

  if (!partial) {
    for (const field of fieldWajib) {
      if (!Object.hasOwn(body, field) || typeof body[field] !== "string" || (body[field] as string).trim() === "") {
        if (!errors.some((e) => e.includes(`'${field}'`))) {
          errors.push(`Field '${field}' wajib diisi`);
        }
      }
    }
  }

  if (errors.length > 0) {
    throw validationError(errors);
  }

  const hasil: ValidasiAnggotaHasil = {};
  if (typeof body.nama === "string") hasil.nama = body.nama.trim();
  if (typeof body.nim === "string") hasil.nim = body.nim.trim();
  if (typeof body.jurusan === "string") hasil.jurusan = body.jurusan.trim();
  if (Object.hasOwn(body, "penggunaId")) {
    hasil.penggunaId = body.penggunaId === null ? null : (body.penggunaId as number);
  }
  return hasil;
};

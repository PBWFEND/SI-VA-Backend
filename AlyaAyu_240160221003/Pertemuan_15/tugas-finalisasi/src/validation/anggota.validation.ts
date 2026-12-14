import { validationError } from "../errors/app-error.ts";

export const bacaIdAnggota = (id: unknown): number => {
  if (typeof id !== "string" || !/^\d+$/.test(id) || Number(id) <= 0) {
    throw validationError(["ID anggota tidak valid"]);
  }
  return Number(id);
};

export const validasiAnggota = (data: unknown, partial = false): Record<string, string> => {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    throw validationError(["Body harus berupa object JSON"]);
  }

  const body = data as Record<string, unknown>;
  const fieldWajib = ["nama", "nim", "jurusan"];
  const fieldDikirim = Object.keys(body);

  if (fieldDikirim.length === 0) {
    throw validationError(["Data tidak boleh kosong"]);
  }

  const fieldTidakDikenal = fieldDikirim.find((field) => !fieldWajib.includes(field));
  if (fieldTidakDikenal) {
    throw validationError([`Field '${fieldTidakDikenal}' tidak diizinkan`]);
  }

  const errors: string[] = [];
  for (const field of fieldDikirim) {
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

  const hasil: Record<string, string> = {};
  for (const field of fieldDikirim) {
    hasil[field] = (body[field] as string).trim();
  }
  return hasil;
};

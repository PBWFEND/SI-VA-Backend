import { validationError } from "../errors/app-error.ts";

// Latihan 1: menambahkan field opsional penerbit
export interface DataBuku {
  judul: string;
  penulis: string;
  stok: number;
  penerbit?: string;
}

export interface FilterBuku {
  judul?: string;
  minStok?: number;
}

export const validasiDataBuku = (body: unknown): DataBuku => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError(["Body harus berupa object JSON"]);
  }

  const record = body as Record<string, unknown>;
  const judul = typeof record.judul === "string" ? record.judul.trim() : "";
  const penulis = typeof record.penulis === "string" ? record.penulis.trim() : "";
  const penerbitMentah = record.penerbit;
  const stokMentah = record.stok;
  const stok =
    typeof stokMentah === "number" && Number.isSafeInteger(stokMentah) && stokMentah >= 0
      ? stokMentah
      : undefined;
  const errors: string[] = [];

  // Catatan Latihan 4: batas backend tetap 100 karakter sementara dokumen OpenAPI diubah menjadi 50
  // untuk mendemonstrasikan bahaya ketidaksesuaian kontrak.
  if (judul === "") {
    errors.push("judul wajib diisi");
  } else if (judul.length > 100) {
    errors.push("judul maksimal 100 karakter");
  }

  if (penulis === "") {
    errors.push("penulis wajib diisi");
  } else if (penulis.length > 80) {
    errors.push("penulis maksimal 80 karakter");
  }

  let penerbit: string | undefined;
  if (penerbitMentah !== undefined) {
    if (typeof penerbitMentah !== "string") {
      errors.push("penerbit harus berupa teks");
    } else if (penerbitMentah.trim().length > 80) {
      errors.push("penerbit maksimal 80 karakter");
    } else if (penerbitMentah.trim() !== "") {
      penerbit = penerbitMentah.trim();
    }
  }

  if (stokMentah !== undefined && stok === undefined) {
    errors.push("stok harus berupa bilangan bulat non-negatif");
  }

  if (errors.length > 0) throw validationError(errors);
  return {
    judul,
    penulis,
    stok: stok ?? 0,
    ...(penerbit !== undefined ? { penerbit } : {}),
  };
};

export const validasiFilter = (query: Record<string, unknown>): FilterBuku => {
  const errors: string[] = [];
  const filter: FilterBuku = {};

  if (query.judul !== undefined) {
    if (typeof query.judul !== "string") {
      errors.push("judul harus berupa teks tunggal");
    } else if (query.judul.length > 100) {
      errors.push("judul maksimal 100 karakter");
    } else {
      filter.judul = query.judul;
    }
  }

  if (query.minStok !== undefined) {
    if (typeof query.minStok !== "string" || !/^\d+$/.test(query.minStok)) {
      errors.push("minStok harus berupa bilangan bulat non-negatif");
    } else {
      filter.minStok = Number(query.minStok);
    }
  }

  if (errors.length > 0) throw validationError(errors);
  return filter;
};

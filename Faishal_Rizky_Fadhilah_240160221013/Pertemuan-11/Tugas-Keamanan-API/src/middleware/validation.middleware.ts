/**
 * Pertemuan 11 — Validasi input ketat untuk API Buku (panjang minimal judul >= 3).
 */

export interface BukuInput {
  judul: string;
  penulis: string;
  stok: number;
}

export const validasiBuku = (body: unknown): { data?: BukuInput; errors: string[] } => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { errors: ["Request body harus berupa objek JSON"] };
  }

  const record = body as Record<string, unknown>;
  const errors: string[] = [];

  if (typeof record.judul !== "string" || record.judul.trim().length < 3) {
    errors.push("Field 'judul' wajib berupa teks minimal 3 karakter");
  } else if (record.judul.trim().length > 100) {
    errors.push("Field 'judul' maksimal 100 karakter");
  }

  if (typeof record.penulis !== "string" || record.penulis.trim().length < 2) {
    errors.push("Field 'penulis' wajib berupa teks minimal 2 karakter");
  }

  if (typeof record.stok !== "number" || !Number.isInteger(record.stok) || record.stok < 0) {
    errors.push("Field 'stok' wajib berupa bilangan bulat >= 0");
  }

  if (errors.length > 0) {
    return { errors };
  }

  return {
    errors: [],
    data: {
      judul: (record.judul as string).trim(),
      penulis: (record.penulis as string).trim(),
      stok: record.stok as number,
    },
  };
};

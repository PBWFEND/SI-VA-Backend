import { validationError } from "../errors/app-error.ts";

export type DataMenu = { nama: string; kategori: string; harga: number; stok: number };

export const validasiDataMenu = (body: unknown): DataMenu => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError(["Body harus berupa object JSON"]);
  }
  const r = body as Record<string, unknown>;
  const nama = typeof r.nama === "string" ? r.nama.trim() : "";
  const kategori = typeof r.kategori === "string" ? r.kategori.trim() : "";
  const harga = typeof r.harga === "number" && Number.isSafeInteger(r.harga) && r.harga > 0 ? r.harga : undefined;
  const stok = r.stok === undefined ? 0 : (typeof r.stok === "number" && Number.isSafeInteger(r.stok) && r.stok >= 0 ? r.stok : undefined);
  const errors: string[] = [];
  if (nama.length < 2 || nama.length > 100) errors.push("nama wajib 2-100 karakter");
  if (kategori.length < 2 || kategori.length > 80) errors.push("kategori wajib 2-80 karakter");
  if (harga === undefined) errors.push("harga harus bilangan bulat positif");
  if (stok === undefined) errors.push("stok harus bilangan bulat non-negatif");
  if (errors.length > 0) throw validationError(errors);
  return { nama, kategori, harga: harga as number, stok: stok as number };
};

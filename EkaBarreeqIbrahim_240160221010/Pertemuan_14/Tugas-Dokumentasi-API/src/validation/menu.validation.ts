import { validationError } from "../errors/app-error.ts";
export type DataMenu = { nama: string; kategori: string; harga: number; stok: number; deskripsi?: string };
export type FilterMenu = { nama?: string; minStok?: number };
export const validasiDataMenu = (body: unknown): DataMenu => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) throw validationError(["Body harus berupa object JSON"]);
  const record = body as Record<string, unknown>;
  const nama = typeof record.nama === "string" ? record.nama.trim() : "";
  const kategori = typeof record.kategori === "string" ? record.kategori.trim() : "";
  const deskripsiMentah = record.deskripsi;
  const hargaMentah = record.harga;
  const harga = typeof hargaMentah === "number" && Number.isSafeInteger(hargaMentah) && hargaMentah > 0 ? hargaMentah : undefined;
  const stokMentah = record.stok;
  const stok = typeof stokMentah === "number" && Number.isSafeInteger(stokMentah) && stokMentah >= 0 ? stokMentah : undefined;
  const errors: string[] = [];
  if (nama === "") errors.push("nama wajib diisi"); else if (nama.length > 100) errors.push("nama maksimal 100 karakter");
  if (kategori === "") errors.push("kategori wajib diisi"); else if (kategori.length > 80) errors.push("kategori maksimal 80 karakter");
  if (hargaMentah === undefined || harga === undefined) errors.push("harga harus berupa bilangan bulat positif");
  if (stokMentah !== undefined && stok === undefined) errors.push("stok harus berupa bilangan bulat non-negatif");
  let deskripsi: string | undefined;
  if (deskripsiMentah !== undefined) {
    if (typeof deskripsiMentah !== "string") errors.push("deskripsi harus berupa teks");
    else if (deskripsiMentah.trim().length > 200) errors.push("deskripsi maksimal 200 karakter");
    else deskripsi = deskripsiMentah.trim();
  }
  if (errors.length > 0) throw validationError(errors);
  return { nama, kategori, harga: harga as number, stok: stok ?? 0, ...(deskripsi !== undefined ? { deskripsi } : {}) };
};
export const validasiFilter = (query: Record<string, unknown>): FilterMenu => {
  const errors: string[] = [];
  const filter: FilterMenu = {};
  if (query.nama !== undefined) {
    if (typeof query.nama !== "string") errors.push("nama harus berupa teks tunggal");
    else if (query.nama.length > 100) errors.push("nama maksimal 100 karakter");
    else filter.nama = query.nama;
  }
  if (query.minStok !== undefined) {
    if (typeof query.minStok !== "string" || !/^\d+$/.test(query.minStok)) errors.push("minStok harus berupa bilangan bulat non-negatif");
    else filter.minStok = Number(query.minStok);
  }
  if (errors.length > 0) throw validationError(errors);
  return filter;
};

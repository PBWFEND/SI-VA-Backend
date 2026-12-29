/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

export type InputAlat = {
  kode: string;
  nama: string;
  lokasi: string;
  jumlahTotal: number;
  kategori: "ELEKTRONIK" | "PROYEKTOR" | "AUDIO" | "JARINGAN";
};

const KATEGORI_VALID = new Set(["ELEKTRONIK", "PROYEKTOR", "AUDIO", "JARINGAN"]);

export const validasiInputAlat = (input: unknown): InputAlat => {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Body harus berupa objek JSON");
  }
  const obj = input as Record<string, unknown>;
  const kode = typeof obj.kode === "string" ? obj.kode.trim() : "";
  const nama = typeof obj.nama === "string" ? obj.nama.trim() : "";
  const lokasi = typeof obj.lokasi === "string" ? obj.lokasi.trim() : "Gudang Utama";
  const jumlahTotal = Number(obj.jumlahTotal);
  const kategori = typeof obj.kategori === "string" ? obj.kategori.trim().toUpperCase() : "";

  if (kode.length < 2 || kode.length > 20) throw new Error("Kode alat wajib 2-20 karakter");
  if (nama.length < 3 || nama.length > 100) throw new Error("Nama alat wajib 3-100 karakter");
  if (!Number.isInteger(jumlahTotal) || jumlahTotal <= 0) throw new Error("Jumlah total harus bilangan bulat positif");
  if (!KATEGORI_VALID.has(kategori)) throw new Error("Kategori alat tidak valid");

  return { kode, nama, lokasi, jumlahTotal, kategori: kategori as InputAlat["kategori"] };
};

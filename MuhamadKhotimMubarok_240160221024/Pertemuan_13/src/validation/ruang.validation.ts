/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

export type InputRuang = {
  kode: string;
  nama: string;
  gedung: string;
  kapasitas: number;
  kategori: "LAB" | "KELAS" | "SEMINAR" | "AUDITORIUM";
};

const KATEGORI_VALID = new Set(["LAB", "KELAS", "SEMINAR", "AUDITORIUM"]);

export const validasiInputRuang = (input: unknown): InputRuang => {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Body harus berupa objek JSON");
  }
  const obj = input as Record<string, unknown>;
  const kode = typeof obj.kode === "string" ? obj.kode.trim() : "";
  const nama = typeof obj.nama === "string" ? obj.nama.trim() : "";
  const gedung = typeof obj.gedung === "string" ? obj.gedung.trim() : "Gedung A";
  const kapasitas = Number(obj.kapasitas);
  const kategori = typeof obj.kategori === "string" ? obj.kategori.trim().toUpperCase() : "";

  if (kode.length < 2 || kode.length > 20) throw new Error("Kode ruang wajib 2-20 karakter");
  if (nama.length < 3 || nama.length > 100) throw new Error("Nama ruang wajib 3-100 karakter");
  if (!Number.isInteger(kapasitas) || kapasitas <= 0) throw new Error("Kapasitas harus bilangan bulat positif");
  if (!KATEGORI_VALID.has(kategori)) throw new Error("Kategori ruang tidak valid");

  return { kode, nama, gedung, kapasitas, kategori: kategori as InputRuang["kategori"] };
};

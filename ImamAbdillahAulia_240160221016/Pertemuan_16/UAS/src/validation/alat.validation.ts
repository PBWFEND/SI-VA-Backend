/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import { AppError } from "../errors/app-error.ts";

export type DataAlatValid = {
  kode: string;
  nama: string;
  lokasi: string;
  jumlahTotal: number;
  jumlahTersedia: number;
  kategori: "ELEKTRONIK" | "PROYEKTOR" | "AUDIO" | "JARINGAN";
  deskripsi?: string;
};

const KATEGORI = new Set(["ELEKTRONIK", "PROYEKTOR", "AUDIO", "JARINGAN"]);

export const validasiDataAlat = (input: unknown): DataAlatValid => {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new AppError(400, "VALIDATION_ERROR", "Body harus berupa objek JSON");
  }
  const obj = input as Record<string, unknown>;
  const kode = typeof obj.kode === "string" ? obj.kode.trim() : "";
  const nama = typeof obj.nama === "string" ? obj.nama.trim() : "";
  const lokasi = typeof obj.lokasi === "string" ? obj.lokasi.trim() : "Gudang Utama";
  const jumlahTotal = Number(obj.jumlahTotal);
  const kategori = typeof obj.kategori === "string" ? obj.kategori.trim().toUpperCase() : "";
  const deskripsi = typeof obj.deskripsi === "string" ? obj.deskripsi.trim() : undefined;

  if (kode.length < 2 || kode.length > 20) throw new AppError(400, "VALIDATION_ERROR", "Kode alat wajib 2-20 karakter");
  if (nama.length < 3 || nama.length > 100) throw new AppError(400, "VALIDATION_ERROR", "Nama alat wajib 3-100 karakter");
  if (!Number.isInteger(jumlahTotal) || jumlahTotal <= 0) throw new AppError(400, "VALIDATION_ERROR", "Jumlah total harus bilangan bulat positif");
  if (!KATEGORI.has(kategori)) throw new AppError(400, "VALIDATION_ERROR", "Kategori harus ELEKTRONIK, PROYEKTOR, AUDIO, atau JARINGAN");

  return {
    kode,
    nama,
    lokasi,
    jumlahTotal,
    jumlahTersedia: jumlahTotal,
    kategori: kategori as DataAlatValid["kategori"],
    ...(deskripsi ? { deskripsi } : {}),
  };
};

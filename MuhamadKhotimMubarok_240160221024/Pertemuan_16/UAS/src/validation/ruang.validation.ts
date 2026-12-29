/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import { AppError } from "../errors/app-error.ts";

export type DataRuangValid = {
  kode: string;
  nama: string;
  gedung: string;
  kapasitas: number;
  kategori: "LAB" | "KELAS" | "SEMINAR" | "AUDITORIUM";
  deskripsi?: string;
};

const KATEGORI = new Set(["LAB", "KELAS", "SEMINAR", "AUDITORIUM"]);

export const validasiDataRuang = (input: unknown): DataRuangValid => {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new AppError(400, "VALIDATION_ERROR", "Body harus berupa objek JSON");
  }
  const obj = input as Record<string, unknown>;
  const kode = typeof obj.kode === "string" ? obj.kode.trim() : "";
  const nama = typeof obj.nama === "string" ? obj.nama.trim() : "";
  const gedung = typeof obj.gedung === "string" ? obj.gedung.trim() : "Gedung A";
  const kapasitas = Number(obj.kapasitas);
  const kategori = typeof obj.kategori === "string" ? obj.kategori.trim().toUpperCase() : "";
  const deskripsi = typeof obj.deskripsi === "string" ? obj.deskripsi.trim() : undefined;

  if (kode.length < 2 || kode.length > 20) throw new AppError(400, "VALIDATION_ERROR", "Kode ruang wajib 2-20 karakter");
  if (nama.length < 3 || nama.length > 100) throw new AppError(400, "VALIDATION_ERROR", "Nama ruang wajib 3-100 karakter");
  if (!Number.isInteger(kapasitas) || kapasitas <= 0) throw new AppError(400, "VALIDATION_ERROR", "Kapasitas harus bilangan bulat positif");
  if (!KATEGORI.has(kategori)) throw new AppError(400, "VALIDATION_ERROR", "Kategori harus LAB, KELAS, SEMINAR, atau AUDITORIUM");

  return { kode, nama, gedung, kapasitas, kategori: kategori as DataRuangValid["kategori"], ...(deskripsi ? { deskripsi } : {}) };
};

import type { Konfigurasi } from "../config/env.ts";

export interface HasilKesiapan {
  status: "siap" | "belum_siap";
  lingkungan: string;
  versi: string;
  uptimeDetik: number;
  database: "terhubung" | "terputus";
}

export function susunLiveness(versi = "1.0.0") {
  return {
    status: "up",
    versi,
    waktu: new Date().toISOString(),
  };
}

export function susunKesiapan(
  konfigurasi: Konfigurasi,
  mulaiPada: number,
  databaseAktif: boolean,
  sekarang: number = Date.now()
): HasilKesiapan {
  const uptimeDetik = Math.max(0, Math.round((sekarang - mulaiPada) / 1000));
  return {
    status: databaseAktif ? "siap" : "belum_siap",
    lingkungan: konfigurasi.lingkungan,
    versi: konfigurasi.versi,
    uptimeDetik,
    database: databaseAktif ? "terhubung" : "terputus",
  };
}

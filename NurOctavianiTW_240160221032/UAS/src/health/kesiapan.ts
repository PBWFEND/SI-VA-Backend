import type { KonfigurasiAplikasi } from "../config/env.ts";

export interface HasilLiveness {
  status: "up";
  aplikasi: string;
  versi: string;
  uptimeDetik: number;
  waktu: string;
}

export interface HasilReadiness {
  status: "siap" | "belum siap";
  lingkungan: string;
  database: "terhubung" | "gagal";
  uptimeDetik: number;
  waktu: string;
}

export const susunLiveness = (
  konfigurasi: Pick<KonfigurasiAplikasi, "namaAplikasi" | "appVersion">,
  mulaiPadaMs: number,
  sekarangMs: number = Date.now()
): HasilLiveness => ({
  status: "up",
  aplikasi: konfigurasi.namaAplikasi,
  versi: konfigurasi.appVersion,
  uptimeDetik: Math.max(0, Math.round(((sekarangMs - mulaiPadaMs) / 1000) * 100) / 100),
  waktu: new Date(sekarangMs).toISOString(),
});

export const susunReadiness = (
  konfigurasi: Pick<KonfigurasiAplikasi, "nodeEnv">,
  databaseTerhubung: boolean,
  mulaiPadaMs: number,
  sekarangMs: number = Date.now()
): HasilReadiness => ({
  status: databaseTerhubung ? "siap" : "belum siap",
  lingkungan: konfigurasi.nodeEnv,
  database: databaseTerhubung ? "terhubung" : "gagal",
  uptimeDetik: Math.max(0, Math.round(((sekarangMs - mulaiPadaMs) / 1000) * 100) / 100),
  waktu: new Date(sekarangMs).toISOString(),
});

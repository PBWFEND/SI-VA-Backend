import type { AppConfig, Lingkungan } from "../config/env.ts";

export interface Kesiapan {
  status: "siap" | "belum";
  uptimeDetik: number;
  versi: string;
  lingkungan: Lingkungan;
  pemeriksaan: {
    konfigurasi: boolean;
    database: boolean;
  };
}

export function hitungUptime(mulaiPada: number, sekarang: number): number {
  return Math.max(0, Math.floor((sekarang - mulaiPada) / 1000));
}

export function susunKesiapan(
  konfigurasi: Pick<AppConfig, "PORT" | "APP_VERSION" | "NODE_ENV">,
  mulaiPada: number,
  sekarang: number = Date.now(),
  databaseSiap = true
): Kesiapan {
  const pemeriksaan = {
    konfigurasi: konfigurasi.PORT > 0 && konfigurasi.APP_VERSION !== "",
    database: databaseSiap,
  };
  const siap = Object.values(pemeriksaan).every(Boolean);

  return {
    status: siap ? "siap" : "belum",
    uptimeDetik: hitungUptime(mulaiPada, sekarang),
    versi: konfigurasi.APP_VERSION,
    lingkungan: konfigurasi.NODE_ENV,
    pemeriksaan,
  };
}

import type { Konfigurasi, Lingkungan } from "../config/jenis.ts";

export type Kesiapan = {
  status: "siap" | "belum";
  uptimeDetik: number;
  versi: string;
  lingkungan: Lingkungan;
  pemeriksaan: {
    konfigurasi: boolean;
    database: boolean;
  };
};

export const hitungUptime = (mulaiPada: number, sekarang: number = Date.now()): number =>
  Math.max(0, Math.floor((sekarang - mulaiPada) / 1000));

export const susunKesiapan = (
  konfig: Konfigurasi,
  mulaiPada: number,
  databaseSiap: boolean,
  sekarang: number = Date.now(),
): Kesiapan => {
  const pemeriksaan = {
    konfigurasi: konfig.port > 0 && konfig.appVersion !== "",
    database: databaseSiap,
  };
  const siap = pemeriksaan.konfigurasi && pemeriksaan.database;

  return {
    status: siap ? "siap" : "belum",
    uptimeDetik: hitungUptime(mulaiPada, sekarang),
    versi: konfig.appVersion,
    lingkungan: konfig.nodeEnv,
    pemeriksaan,
  };
};

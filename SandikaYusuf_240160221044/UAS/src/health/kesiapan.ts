import type { Konfigurasi } from "../config/env.ts";
import type { Lingkungan } from "../config/jenis.ts";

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

export const hitungUptime = (mulaiPada: number, sekarang: number): number =>
  Math.max(0, Math.floor((sekarang - mulaiPada) / 1000));

export const susunKesiapan = async (
  konfigurasi: Konfigurasi,
  mulaiPada: number,
  cekDatabase: () => Promise<boolean>,
  sekarang: number = Date.now(),
): Promise<Kesiapan> => {
  let dbSiap = false;
  try {
    dbSiap = await cekDatabase();
  } catch {
    dbSiap = false;
  }

  const pemeriksaan = {
    konfigurasi: konfigurasi.port > 0 && konfigurasi.versi !== "",
    database: dbSiap,
  };
  const siap = pemeriksaan.konfigurasi && pemeriksaan.database;

  return {
    status: siap ? "siap" : "belum",
    uptimeDetik: hitungUptime(mulaiPada, sekarang),
    versi: konfigurasi.versi,
    lingkungan: konfigurasi.lingkungan,
    pemeriksaan,
  };
};

import type { Konfigurasi } from "../config/env.ts";

export function susunLiveness(versi = "1.0.0") {
  return {
    status: "up",
    versi,
    waktu: new Date().toISOString(),
  };
}

export function susunKesiapan(
  cfg: Konfigurasi,
  mulaiPada: number,
  databaseAktif: boolean,
  sekarang: number = Date.now()
) {
  return {
    status: databaseAktif ? ("siap" as const) : ("belum_siap" as const),
    lingkungan: cfg.lingkungan,
    versi: cfg.versi,
    uptimeDetik: Math.max(0, Math.round((sekarang - mulaiPada) / 1000)),
    database: databaseAktif ? ("terhubung" as const) : ("terputus" as const),
  };
}

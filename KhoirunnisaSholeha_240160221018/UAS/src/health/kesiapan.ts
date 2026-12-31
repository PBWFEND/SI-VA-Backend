import { type Konfigurasi } from "../config/env.ts";

export interface DataLiveness {
  status: "up";
  version: string;
  uptimeSeconds: number;
}

export interface DataKesiapan {
  status: "siap" | "belum_siap";
  environment: string;
  version: string;
  uptimeSeconds: number;
  checks: {
    konfigurasi: "ok";
    database: "ok" | "gagal";
  };
}

export const susunLiveness = (
  konfigurasi: Konfigurasi,
  mulaiPada: number,
  sekarang: number = Date.now(),
): DataLiveness => ({
  status: "up",
  version: konfigurasi.appVersion,
  uptimeSeconds: Math.max(0, Math.floor((sekarang - mulaiPada) / 1000)),
});

export const susunKesiapan = (
  konfigurasi: Konfigurasi,
  mulaiPada: number,
  databaseOk: boolean,
  sekarang: number = Date.now(),
): DataKesiapan => ({
  status: databaseOk ? "siap" : "belum_siap",
  environment: konfigurasi.nodeEnv,
  version: konfigurasi.appVersion,
  uptimeSeconds: Math.max(0, Math.floor((sekarang - mulaiPada) / 1000)),
  checks: {
    konfigurasi: "ok",
    database: databaseOk ? "ok" : "gagal",
  },
});

/**
 * Pertemuan 12 — Konfigurasi environment terpusat (E-Warung Kampus)
 * Identitas: Eka Barreeq Ibrahim | NIM: 240160221010 | Kelas: SI-VA
 */

import "dotenv/config";

export type Lingkungan = "development" | "test" | "production";
export type TingkatLog = "debug" | "info" | "warn" | "error";

export type Konfigurasi = {
  nodeEnv: Lingkungan;
  port: number;
  databaseUrl: string;
  logLevel: TingkatLog;
  corsOrigin: string[];
};

const bacaTeks = (nama: string, cadangan?: string): string => {
  const mentah = process.env[nama];
  const nilai = typeof mentah === "string" ? mentah.trim() : "";
  if (nilai !== "") return nilai;
  if (cadangan !== undefined) return cadangan;
  throw new Error(`Konfigurasi ${nama} wajib diisi`);
};

const bacaAngka = (nama: string, cadangan: number): number => {
  const mentah = process.env[nama];
  const nilai = typeof mentah === "string" ? mentah.trim() : "";
  if (nilai === "") return cadangan;
  const angka = Number(nilai);
  if (!Number.isInteger(angka) || angka <= 0) {
    throw new Error(`Konfigurasi ${nama} harus bilangan bulat positif, diterima "${nilai}"`);
  }
  return angka;
};

const bacaLingkungan = (): Lingkungan => {
  const nilai = bacaTeks("NODE_ENV", "development");
  if (nilai === "production" || nilai === "test") return nilai;
  return "development";
};

const bacaTingkatLog = (): TingkatLog => {
  const nilai = bacaTeks("LOG_LEVEL", "info").toLowerCase();
  if (nilai === "debug" || nilai === "warn" || nilai === "error") return nilai;
  return "info";
};

const bacaDaftarOrigin = (): string[] =>
  bacaTeks("CORS_ORIGIN", "http://localhost:5173")
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

export const muatKonfigurasi = (): Konfigurasi => ({
  nodeEnv: bacaLingkungan(),
  port: bacaAngka("PORT", 3012),
  databaseUrl: bacaTeks("DATABASE_URL", "file:./prisma/dev.db"),
  logLevel: bacaTingkatLog(),
  corsOrigin: bacaDaftarOrigin(),
});

export const konfigurasi = Object.freeze(muatKonfigurasi());
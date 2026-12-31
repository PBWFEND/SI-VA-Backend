/**
 * Konfigurasi environment terpusat & tervalidasi (Pertemuan 12).
 * Seluruh pembacaan process.env dipusatkan di modul ini lalu dibekukan (Object.freeze).
 */

import "dotenv/config";

export type Lingkungan = "development" | "test" | "production";
export type TingkatLog = "debug" | "info" | "warn" | "error";

export interface Konfigurasi {
  nodeEnv: Lingkungan;
  port: number;
  databaseUrl: string;
  logLevel: TingkatLog;
  corsOrigin: string[];
  jwtSecret: string;
  jwtExpiresIn: string;
}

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
  if (!Number.isInteger(angka) || angka <= 0 || angka > 65535) {
    throw new Error(`Konfigurasi ${nama} harus bilangan bulat positif (1-65535), diterima "${nilai}"`);
  }
  return angka;
};

const bacaLingkungan = (): Lingkungan => {
  const nilai = bacaTeks("NODE_ENV", "development").toLowerCase();
  if (nilai === "development" || nilai === "production" || nilai === "test") {
    return nilai;
  }
  throw new Error(`Konfigurasi NODE_ENV tidak valid: "${nilai}". Pilihan: development, test, production`);
};

const bacaTingkatLog = (): TingkatLog => {
  const nilai = bacaTeks("LOG_LEVEL", "info").toLowerCase();
  if (nilai === "debug" || nilai === "info" || nilai === "warn" || nilai === "error") {
    return nilai;
  }
  throw new Error(`Konfigurasi LOG_LEVEL tidak valid: "${nilai}". Pilihan: debug, info, warn, error`);
};

const bacaDaftarOrigin = (): string[] =>
  bacaTeks("CORS_ORIGIN", "http://localhost:3000,http://127.0.0.1:3000,https://akademik.unsap.ac.id")
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

const bacaJwtSecret = (nodeEnv: Lingkungan): string => {
  const nilai = bacaTeks(
    "JWT_SECRET",
    nodeEnv === "production" ? undefined : "dev_only_secret_ganti_di_env_lokal",
  );
  if (nodeEnv === "production" && nilai.length < 32) {
    throw new Error("Konfigurasi JWT_SECRET minimal 32 karakter pada mode production");
  }
  return nilai;
};

export const muatKonfigurasi = (): Konfigurasi => {
  const nodeEnv = bacaLingkungan();
  return {
    nodeEnv,
    port: bacaAngka("PORT", 3012),
    databaseUrl: bacaTeks("DATABASE_URL", "file:./prisma/dev.db"),
    logLevel: bacaTingkatLog(),
    corsOrigin: bacaDaftarOrigin(),
    jwtSecret: bacaJwtSecret(nodeEnv),
    jwtExpiresIn: bacaTeks("JWT_EXPIRES_IN", "15m"),
  };
};

export const konfigurasi: Readonly<Konfigurasi> = Object.freeze(muatKonfigurasi());

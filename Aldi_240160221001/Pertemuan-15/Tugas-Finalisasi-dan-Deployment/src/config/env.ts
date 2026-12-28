/**
 * Konfigurasi environment terpusat & tervalidasi (Pertemuan 15).
 * Seluruh masalah konfigurasi dikumpulkan dalam satu KonfigurasiError.
 * Hasil konfigurasi dibekukan (Object.freeze) agar tidak berubah saat runtime.
 */

import "dotenv/config";
import type { Lingkungan, TingkatLog } from "./jenis.ts";

export class KonfigurasiError extends Error {
  readonly masalah: string[];

  constructor(masalah: string[]) {
    super(`Konfigurasi tidak valid: ${masalah.join("; ")}`);
    this.name = "KonfigurasiError";
    this.masalah = masalah;
  }
}

export interface Konfigurasi {
  lingkungan: Lingkungan;
  nodeEnv: Lingkungan;
  port: number;
  versi: string;
  namaAplikasi: string;
  logLevel: TingkatLog;
  databaseUrl: string;
  corsOrigin: string[];
  jwtSecret: string;
  jwtExpiresIn: string;
  batasTutupMs: number;
}

const bacaTeks = (env: NodeJS.ProcessEnv, nama: string): string => {
  const mentah = env[nama];
  return typeof mentah === "string" ? mentah.trim() : "";
};

const bacaLingkungan = (env: NodeJS.ProcessEnv, masalah: string[]): Lingkungan => {
  const nilai = bacaTeks(env, "NODE_ENV");
  if (nilai === "") return "development";
  if (nilai === "development" || nilai === "test" || nilai === "production") return nilai;
  masalah.push(`NODE_ENV harus development, test, atau production (diterima "${nilai}")`);
  return "development";
};

const bacaPort = (env: NodeJS.ProcessEnv, masalah: string[]): number => {
  const nilai = bacaTeks(env, "PORT");
  if (nilai === "") return 3015;
  const angka = Number(nilai);
  if (!Number.isInteger(angka) || angka < 1 || angka > 65535) {
    masalah.push(`PORT harus bilangan bulat 1 sampai 65535 (diterima "${nilai}")`);
    return 3015;
  }
  return angka;
};

const bacaTingkatLog = (env: NodeJS.ProcessEnv, masalah: string[]): TingkatLog => {
  const nilai = bacaTeks(env, "LOG_LEVEL").toLowerCase();
  if (nilai === "") return "info";
  if (nilai === "debug" || nilai === "info" || nilai === "warn" || nilai === "error") return nilai;
  masalah.push(`LOG_LEVEL harus debug, info, warn, atau error (diterima "${nilai}")`);
  return "info";
};

const bacaCorsOrigin = (env: NodeJS.ProcessEnv, lingkungan: Lingkungan, masalah: string[]): string[] => {
  const mentah = bacaTeks(env, "CORS_ORIGIN");
  if (mentah === "") {
    if (lingkungan === "production") return [];
    return ["http://localhost:3000", "http://127.0.0.1:3000", "https://akademik.unsap.ac.id"];
  }
  const hasil: string[] = [];
  for (const item of mentah.split(",").map((s) => s.trim()).filter(Boolean)) {
    if (item === "*") {
      masalah.push("CORS_ORIGIN tidak boleh menggunakan wildcard '*'");
      continue;
    }
    try {
      const parsed = new URL(item);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        masalah.push(`CORS_ORIGIN harus berupa URL http/https valid (diterima "${item}")`);
      } else {
        hasil.push(parsed.origin);
      }
    } catch {
      masalah.push(`CORS_ORIGIN harus berupa URL http/https valid (diterima "${item}")`);
    }
  }
  return hasil;
};

const bacaBatasTutupMs = (env: NodeJS.ProcessEnv, masalah: string[]): number => {
  const mentah = bacaTeks(env, "BATAS_TUTUP_MS");
  if (mentah === "") return 10_000;
  const angka = Number(mentah);
  if (!Number.isInteger(angka) || angka < 1) {
    masalah.push(`BATAS_TUTUP_MS harus bilangan bulat positif (diterima "${mentah}")`);
    return 10_000;
  }
  return angka;
};

export const samarkanDatabaseUrl = (nilai: string): string => {
  if (nilai === "") return "(belum diisi)";
  const pola = /^(?<skema>[a-z]+:\/\/)(?<akun>[^@/]+@)?(?<sisa>.*)$/i;
  const cocok = pola.exec(nilai);
  if (cocok?.groups === undefined) return nilai;
  const akun = cocok.groups.akun === undefined ? "" : "***@";
  return `${cocok.groups.skema}${akun}${cocok.groups.sisa}`;
};

export const bacaKonfigurasi = (env: NodeJS.ProcessEnv): Konfigurasi => {
  const masalah: string[] = [];
  const lingkungan = bacaLingkungan(env, masalah);
  const port = bacaPort(env, masalah);
  const logLevel = bacaTingkatLog(env, masalah);
  const versi = bacaTeks(env, "APP_VERSION") || "1.0.0";
  const namaAplikasi = bacaTeks(env, "APP_NAME") || "Sistem Informasi Akademik - Mahasiswa API";
  const databaseUrl = bacaTeks(env, "DATABASE_URL");
  const corsOrigin = bacaCorsOrigin(env, lingkungan, masalah);
  const batasTutupMs = bacaBatasTutupMs(env, masalah);
  const jwtSecretRaw = bacaTeks(env, "JWT_SECRET");
  const jwtExpiresIn = bacaTeks(env, "JWT_EXPIRES_IN") || "15m";

  if (lingkungan === "production" && databaseUrl === "") {
    masalah.push("DATABASE_URL wajib diisi ketika NODE_ENV=production");
  }

  let jwtSecret = jwtSecretRaw;
  if (lingkungan === "production") {
    if (jwtSecretRaw === "") {
      masalah.push("JWT_SECRET wajib diisi ketika NODE_ENV=production");
    } else if (jwtSecretRaw.length < 32) {
      masalah.push("JWT_SECRET minimal 32 karakter ketika NODE_ENV=production");
    }
  } else if (jwtSecret === "") {
    jwtSecret = "dev_only_secret_ganti_di_env_lokal";
  }

  if (masalah.length > 0) throw new KonfigurasiError(masalah);

  return Object.freeze({
    lingkungan,
    nodeEnv: lingkungan,
    port,
    versi,
    namaAplikasi,
    logLevel,
    databaseUrl: databaseUrl === "" ? "file:./prisma/dev.db" : databaseUrl,
    corsOrigin,
    jwtSecret,
    jwtExpiresIn,
    batasTutupMs,
  });
};

let tersimpan: Konfigurasi | undefined;

export const ambilKonfigurasi = (): Konfigurasi => {
  tersimpan ??= bacaKonfigurasi(process.env);
  return tersimpan;
};

export const resetKonfigurasiCache = (): void => {
  tersimpan = undefined;
};

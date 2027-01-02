import type { Konfigurasi, Lingkungan, TingkatLog } from "./jenis.js";

const LINGKUNGAN_VALID: readonly Lingkungan[] = ["development", "production", "test"];
const LOG_VALID: readonly TingkatLog[] = ["debug", "info", "warn", "error"];

export class KonfigurasiError extends Error {
  public readonly masalah: readonly string[];

  constructor(masalah: readonly string[]) {
    super(`Konfigurasi environment tidak valid:\n- ${masalah.join("\n- ")}`);
    this.name = "KonfigurasiError";
    this.masalah = masalah;
  }
}

export const samarkanDatabaseUrl = (nilai: string): string => {
  const trimmed = nilai.trim();
  if (trimmed === "") return "(belum diisi)";
  const pola = /^(?<skema>[a-z][a-z0-9+.-]*:\/\/)(?<akun>[^@/]+@)?(?<sisa>.*)$/i;
  const cocok = pola.exec(trimmed);
  if (cocok?.groups === undefined) return "(tersamar)";
  const akun = cocok.groups.akun === undefined ? "" : "***@";
  return `${cocok.groups.skema}${akun}${cocok.groups.sisa}`;
};

const bacaLingkungan = (env: NodeJS.ProcessEnv, masalah: string[]): Lingkungan => {
  const mentah = (env.NODE_ENV ?? "development").trim();
  if ((LINGKUNGAN_VALID as readonly string[]).includes(mentah)) {
    return mentah as Lingkungan;
  }
  masalah.push(`NODE_ENV tidak dikenal ("${mentah}"). Gunakan: development, production, test`);
  return "development";
};

const bacaPort = (env: NodeJS.ProcessEnv, masalah: string[]): number => {
  const mentah = (env.PORT ?? "3015").trim();
  if (!/^\d+$/.test(mentah)) {
    masalah.push(`PORT harus berupa angka bulat 1-65535 (diterima: "${mentah}")`);
    return 3015;
  }
  const nilai = Number(mentah);
  if (nilai < 1 || nilai > 65535) {
    masalah.push(`PORT di luar rentang 1-65535 (diterima: ${nilai})`);
    return 3015;
  }
  return nilai;
};

const bacaTingkatLog = (env: NodeJS.ProcessEnv, masalah: string[]): TingkatLog => {
  const mentah = (env.LOG_LEVEL ?? "info").trim();
  if ((LOG_VALID as readonly string[]).includes(mentah)) {
    return mentah as TingkatLog;
  }
  masalah.push(`LOG_LEVEL tidak valid ("${mentah}"). Gunakan: debug, info, warn, error`);
  return "info";
};

export const bacaKonfigurasi = (env: NodeJS.ProcessEnv): Konfigurasi => {
  const masalah: string[] = [];

  const lingkungan = bacaLingkungan(env, masalah);
  const port = bacaPort(env, masalah);
  const logLevel = bacaTingkatLog(env, masalah);
  const namaAplikasi = (env.APP_NAME ?? "rest-api-buku").trim() || "rest-api-buku";
  const versi = (env.APP_VERSION ?? "1.0.0").trim() || "1.0.0";
  const databaseUrl = (env.DATABASE_URL ?? "").trim();
  const corsOrigin = (env.CORS_ORIGIN ?? "*").trim() || "*";

  if (lingkungan === "production" && databaseUrl === "") {
    masalah.push("DATABASE_URL wajib diisi ketika NODE_ENV=production");
  }

  if (masalah.length > 0) {
    throw new KonfigurasiError(masalah);
  }

  return Object.freeze({
    lingkungan,
    port,
    versi,
    namaAplikasi,
    logLevel,
    databaseUrl,
    corsOrigin,
  });
};

export const ambilKonfigurasi = (): Konfigurasi => bacaKonfigurasi(process.env);

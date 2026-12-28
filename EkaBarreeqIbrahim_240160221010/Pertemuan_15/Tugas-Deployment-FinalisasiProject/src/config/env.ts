import type { Lingkungan, TingkatLog } from "./jenis.ts";

export type Konfigurasi = {
  readonly lingkungan: Lingkungan;
  readonly port: number;
  readonly namaAplikasi: string;
  readonly versi: string;
  readonly logLevel: TingkatLog;
  readonly databaseUrl: string;
};

export class KonfigurasiError extends Error {
  readonly masalah: string[];
  constructor(masalah: string[]) {
    super(`Konfigurasi tidak valid: ${masalah.join("; ")}`);
    this.name = "KonfigurasiError";
    this.masalah = masalah;
  }
}

const bacaLingkungan = (env: NodeJS.ProcessEnv, masalah: string[]): Lingkungan => {
  const nilai = (env.NODE_ENV ?? "development").trim();
  if (nilai === "development" || nilai === "test" || nilai === "production") return nilai;
  masalah.push(`NODE_ENV tidak dikenal: "${nilai}"`);
  return "development";
};

const bacaPort = (env: NodeJS.ProcessEnv, masalah: string[]): number => {
  const mentah = (env.PORT ?? "3015").trim();
  if (!/^\d+$/.test(mentah)) { masalah.push(`PORT harus bilangan bulat 1-65535, diterima "${mentah}"`); return 3015; }
  const port = Number(mentah);
  if (port < 1 || port > 65535) { masalah.push(`PORT di luar rentang 1-65535: ${port}`); return 3015; }
  return port;
};

const bacaTingkatLog = (env: NodeJS.ProcessEnv, masalah: string[]): TingkatLog => {
  const nilai = (env.LOG_LEVEL ?? "info").trim().toLowerCase();
  if (nilai === "debug" || nilai === "info" || nilai === "warn" || nilai === "error") return nilai;
  masalah.push(`LOG_LEVEL tidak dikenal: "${nilai}"`);
  return "info";
};

export const samarkanDatabaseUrl = (nilai: string): string => {
  if (nilai === "") return "(belum diisi)";
  const pola = /^(?<skema>[a-z]+:\/\/)(?<akun>[^@/]+@)?(?<sisa>.*)$/i;
  const cocok = pola.exec(nilai);
  if (cocok?.groups === undefined) return nilai;
  return `${cocok.groups.skema}${cocok.groups.akun === undefined ? "" : "***@"}${cocok.groups.sisa}`;
};

export const bacaKonfigurasi = (env: NodeJS.ProcessEnv): Konfigurasi => {
  const masalah: string[] = [];
  const lingkungan = bacaLingkungan(env, masalah);
  const port = bacaPort(env, masalah);
  const logLevel = bacaTingkatLog(env, masalah);
  const namaAplikasi = (env.APP_NAME ?? "API E-Warung Kampus").trim();
  const versi = (env.APP_VERSION ?? "1.0.0").trim();
  const databaseUrl = (env.DATABASE_URL ?? "").trim();
  if (lingkungan === "production" && databaseUrl === "") masalah.push("DATABASE_URL wajib diisi pada lingkungan production");
  if (masalah.length > 0) throw new KonfigurasiError(masalah);
  return Object.freeze({ lingkungan, port, namaAplikasi, versi, logLevel, databaseUrl });
};

export const ambilKonfigurasi = (): Konfigurasi => bacaKonfigurasi(process.env);

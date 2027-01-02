/**
 * Konfigurasi aplikasi dibaca dari environment variable.
 * Tujuan: memusatkan pembacaan env agar tidak tersebar di kode dan memastikan
 *         nilai penting tervalidasi sebelum server berjalan.
 */

export type Konfigurasi = {
  lingkungan: "development" | "test" | "production";
  port: number;
  appName: string;
  versi: string;
  logLevel: "debug" | "info" | "warn" | "error";
  databaseUrl: string;
  jwtSecret: string;
  jwtExpiresIn: string;
};

export class KonfigurasiError extends Error {
  masalah: string[];

  constructor(masalah: string[]) {
    super(`Konfigurasi tidak valid:\n- ${masalah.join("\n- ")}`);
    this.name = "KonfigurasiError";
    this.masalah = masalah;
  }
}

const LEVEL_LOG = new Set(["debug", "info", "warn", "error"]);
const LINGKUNGAN = new Set(["development", "test", "production"]);

export const bacaKonfigurasi = (sumber: NodeJS.ProcessEnv = process.env): Konfigurasi => {
  const masalah: string[] = [];

  const lingkunganMentah = sumber.NODE_ENV ?? "development";
  if (!LINGKUNGAN.has(lingkunganMentah)) {
    masalah.push("NODE_ENV harus development, test, atau production");
  }
  const lingkungan = (LINGKUNGAN.has(lingkunganMentah) ? lingkunganMentah : "development") as Konfigurasi["lingkungan"];

  const portMentah = sumber.PORT ?? "3016";
  const port = /^\d+$/.test(portMentah) ? Number(portMentah) : NaN;
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    masalah.push("PORT harus bilangan bulat antara 1 sampai 65535");
  }

  const logLevelMentah = sumber.LOG_LEVEL ?? "info";
  if (!LEVEL_LOG.has(logLevelMentah)) {
    masalah.push("LOG_LEVEL harus debug, info, warn, atau error");
  }
  const logLevel = (LEVEL_LOG.has(logLevelMentah) ? logLevelMentah : "info") as Konfigurasi["logLevel"];

  const databaseUrl = (sumber.DATABASE_URL ?? "./data/app.db").trim();
  if (databaseUrl === "") {
    masalah.push("DATABASE_URL wajib diisi");
  }

  const jwtSecret = (sumber.JWT_SECRET ?? "").trim();
  if (jwtSecret === "") {
    masalah.push("JWT_SECRET wajib diisi");
  } else if (jwtSecret.length < 16) {
    masalah.push("JWT_SECRET minimal 16 karakter");
  }

  if (lingkungan === "production" && jwtSecret === "ganti-dengan-secret-lokal-yang-panjang") {
    masalah.push("JWT_SECRET tidak boleh memakai nilai contoh di production");
  }

  const appName = (sumber.APP_NAME ?? "API Sistem Informasi Perpustakaan").trim() || "API Sistem Informasi Perpustakaan";
  const versi = (sumber.APP_VERSION ?? "1.0.0").trim() || "1.0.0";
  const jwtExpiresIn = (sumber.JWT_EXPIRES_IN ?? "1d").trim() || "1d";

  if (masalah.length > 0) throw new KonfigurasiError(masalah);

  return { lingkungan, port, appName, versi, logLevel, databaseUrl, jwtSecret, jwtExpiresIn };
};

let cache: Konfigurasi | null = null;

export const ambilKonfigurasi = (): Konfigurasi => {
  if (cache === null) cache = bacaKonfigurasi();
  return cache;
};

export const resetKonfigurasiUntukTest = (): void => {
  cache = null;
};

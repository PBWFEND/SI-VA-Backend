import "dotenv/config";
import type { Konfigurasi, Lingkungan, TingkatLog } from "./jenis.ts";

export class KonfigurasiError extends Error {
  readonly masalah: string[];

  constructor(masalah: string[]) {
    super(`Konfigurasi tidak valid: ${masalah.join("; ")}`);
    this.name = "KonfigurasiError";
    this.masalah = masalah;
  }
}

const LINGKUNGAN_SAH = new Set<Lingkungan>(["development", "test", "production"]);
const TINGKAT_LOG_SAH = new Set<TingkatLog>(["debug", "info", "warn", "error"]);

const bacaBilanganBulat = (
  nilaiMentah: string | undefined,
  nama: string,
  bawaan: number,
  minimum: number,
  maksimum: number,
  masalah: string[],
): number => {
  const bersih = nilaiMentah?.trim();
  if (!bersih) return bawaan;
  if (!/^-?\d+$/.test(bersih)) {
    masalah.push(`${nama} harus berupa bilangan bulat antara ${minimum} sampai ${maksimum}`);
    return bawaan;
  }
  const angka = Number(bersih);
  if (!Number.isSafeInteger(angka) || angka < minimum || angka > maksimum) {
    masalah.push(`${nama} harus berupa bilangan bulat antara ${minimum} sampai ${maksimum}`);
    return bawaan;
  }
  return angka;
};

export const samarkanDatabaseUrl = (url: string): string =>
  url.replace(/([a-zA-Z][a-zA-Z0-9+.-]*:\/\/[^:/@\s]+:)[^@\s]+(@)/, "$1***$2");

export const bacaKonfigurasi = (
  sumber: Record<string, string | undefined> = process.env,
): Konfigurasi => {
  const masalah: string[] = [];

  const envMentah = sumber.NODE_ENV?.trim();
  let nodeEnv: Lingkungan = "development";
  if (envMentah !== undefined && envMentah !== "") {
    if (!LINGKUNGAN_SAH.has(envMentah as Lingkungan)) {
      masalah.push("NODE_ENV harus salah satu dari development, test, atau production");
    } else {
      nodeEnv = envMentah as Lingkungan;
    }
  }

  const port = bacaBilanganBulat(sumber.PORT, "PORT", 3015, 1, 65535, masalah);

  const appNameMentah = sumber.APP_NAME;
  const appName = appNameMentah === undefined ? "Sistem Informasi Perpustakaan" : appNameMentah.trim();
  if (appName.length === 0) {
    masalah.push("APP_NAME tidak boleh kosong");
  }

  const appVersionMentah = sumber.APP_VERSION;
  const appVersion = appVersionMentah === undefined ? "1.0.0" : appVersionMentah.trim();
  if (appVersion.length === 0) {
    masalah.push("APP_VERSION tidak boleh kosong");
  }

  const logMentah = sumber.LOG_LEVEL?.trim();
  let logLevel: TingkatLog = "info";
  if (logMentah !== undefined && logMentah !== "") {
    if (!TINGKAT_LOG_SAH.has(logMentah as TingkatLog)) {
      masalah.push("LOG_LEVEL harus salah satu dari debug, info, warn, atau error");
    } else {
      logLevel = logMentah as TingkatLog;
    }
  }

  const dbMentah = sumber.DATABASE_URL?.trim();
  if (nodeEnv === "production" && !dbMentah) {
    masalah.push("DATABASE_URL wajib diisi ketika NODE_ENV=production");
  }
  const databaseUrl = dbMentah || "file:./prisma/uas.db";

  const jwtSecret = sumber.JWT_SECRET?.trim() ?? "";
  if (Buffer.byteLength(jwtSecret, "utf8") < 32) {
    masalah.push("JWT_SECRET wajib diisi minimal 32 byte");
  }

  const jwtExpiresMentah = sumber.JWT_EXPIRES_IN;
  const jwtExpiresIn = jwtExpiresMentah === undefined ? "15m" : jwtExpiresMentah.trim();
  if (jwtExpiresIn.length === 0) {
    masalah.push("JWT_EXPIRES_IN tidak boleh kosong");
  }

  const corsMentah = sumber.CORS_ORIGIN ?? "http://localhost:5173,http://localhost:3000";
  const corsOrigin = corsMentah
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  if (corsOrigin.length === 0) {
    masalah.push("CORS_ORIGIN harus memuat minimal satu origin yang valid");
  }

  const rateLimitWindowMs = bacaBilanganBulat(
    sumber.RATE_LIMIT_WINDOW_MS,
    "RATE_LIMIT_WINDOW_MS",
    15_000,
    1,
    86_400_000,
    masalah,
  );
  const rateLimitMax = bacaBilanganBulat(
    sumber.RATE_LIMIT_MAX,
    "RATE_LIMIT_MAX",
    20,
    1,
    1_000_000,
    masalah,
  );
  const authRateLimitMax = bacaBilanganBulat(
    sumber.AUTH_RATE_LIMIT_MAX,
    "AUTH_RATE_LIMIT_MAX",
    10,
    1,
    1_000_000,
    masalah,
  );

  if (masalah.length > 0) {
    throw new KonfigurasiError(masalah);
  }

  return Object.freeze({
    nodeEnv,
    port,
    appName,
    appVersion,
    databaseUrl,
    logLevel,
    corsOrigin,
    jwtSecret,
    jwtExpiresIn,
    rateLimitWindowMs,
    rateLimitMax,
    authRateLimitMax,
  });
};

let cacheKonfigurasi: Konfigurasi | undefined;

export const ambilKonfigurasi = (): Konfigurasi => {
  if (cacheKonfigurasi === undefined) {
    cacheKonfigurasi = bacaKonfigurasi(process.env);
  }
  return cacheKonfigurasi;
};

export const resetCacheKonfigurasi = (): void => {
  cacheKonfigurasi = undefined;
};

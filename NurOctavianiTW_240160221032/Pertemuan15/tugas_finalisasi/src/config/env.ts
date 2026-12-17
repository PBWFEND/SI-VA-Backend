import "dotenv/config";

export type LingkunganAplikasi = "development" | "test" | "production";
export type TingkatLog = "debug" | "info" | "warn" | "error";

export interface KonfigurasiAplikasi {
  readonly nodeEnv: LingkunganAplikasi;
  readonly port: number;
  readonly appVersion: string;
  readonly namaAplikasi: string;
  readonly databaseUrl: string;
  readonly logLevel: TingkatLog;
  readonly jwtSecret: string;
  readonly jwtExpiresIn: string;
  readonly corsOrigins: readonly string[];
  readonly rateLimitWindowMs: number;
  readonly rateLimitMax: number;
  readonly rateLimitWriteMax: number;
}

export class KonfigurasiError extends Error {
  readonly masalah: readonly string[];

  constructor(masalah: string[]) {
    super(`Konfigurasi environment tidak valid:\n- ${masalah.join("\n- ")}`);
    this.name = "KonfigurasiError";
    this.masalah = Object.freeze([...masalah]);
  }
}

const LINGKUNGAN_VALID = new Set<string>(["development", "test", "production"]);
const LOG_LEVEL_VALID = new Set<string>(["debug", "info", "warn", "error"]);
const MIN_JWT_SECRET_BYTES = 32;

const bacaAngkaPositif = (
  env: NodeJS.ProcessEnv,
  nama: string,
  cadangan: number,
  masalah: string[],
  maks?: number
): number => {
  const mentah = env[nama];
  const nilai = typeof mentah === "string" ? mentah.trim() : "";
  if (nilai === "") return cadangan;

  const angka = Number(nilai);
  if (!Number.isInteger(angka) || angka <= 0 || (maks !== undefined && angka > maks)) {
    const batas = maks !== undefined ? ` (1-${maks})` : "";
    masalah.push(`${nama} harus bilangan bulat positif${batas}, diterima "${nilai}"`);
    return cadangan;
  }
  return angka;
};

/**
 * Menyamarkan kredensial pada DATABASE_URL sebelum dicetak ke log atau output preflight.
 */
export const samarkanDatabaseUrl = (nilai: string): string => {
  if (nilai.trim() === "") return "(belum diisi)";
  const pola = /^(?<skema>[a-z0-9+.-]+:\/\/)(?<akun>[^@/]+@)?(?<sisa>.*)$/i;
  const cocok = pola.exec(nilai);
  if (cocok?.groups === undefined) return nilai;
  const akun = cocok.groups.akun === undefined ? "" : "***@";
  return `${cocok.groups.skema}${akun}${cocok.groups.sisa}`;
};

/**
 * Membaca, memvalidasi seluruh variabel sekaligus, dan membekukan konfigurasi.
 */
export const bacaKonfigurasi = (
  env: NodeJS.ProcessEnv = process.env
): KonfigurasiAplikasi => {
  const masalah: string[] = [];

  const nodeEnvRaw = (env.NODE_ENV ?? "development").trim();
  if (!LINGKUNGAN_VALID.has(nodeEnvRaw)) {
    masalah.push(
      `NODE_ENV harus development, test, atau production, diterima "${nodeEnvRaw}"`
    );
  }
  const nodeEnv = (LINGKUNGAN_VALID.has(nodeEnvRaw) ? nodeEnvRaw : "development") as LingkunganAplikasi;

  const logLevelRaw = (env.LOG_LEVEL ?? "info").trim();
  if (!LOG_LEVEL_VALID.has(logLevelRaw)) {
    masalah.push(
      `LOG_LEVEL harus debug, info, warn, atau error, diterima "${logLevelRaw}"`
    );
  }
  const logLevel = (LOG_LEVEL_VALID.has(logLevelRaw) ? logLevelRaw : "info") as TingkatLog;

  const port = bacaAngkaPositif(env, "PORT", 3015, masalah, 65535);
  const appVersion = (env.APP_VERSION ?? "1.5.0").trim() || "1.5.0";
  const namaAplikasi = "Sistem Informasi Perpustakaan";

  const databaseUrlRaw = (env.DATABASE_URL ?? "").trim();
  let databaseUrl = databaseUrlRaw;
  if (nodeEnv === "production") {
    if (databaseUrlRaw === "") {
      masalah.push("DATABASE_URL wajib diisi ketika NODE_ENV=production");
    }
  } else if (databaseUrlRaw === "") {
    databaseUrl = "file:./prisma/dev.db";
  }

  const jwtSecret = (env.JWT_SECRET ?? "").trim();
  if (Buffer.byteLength(jwtSecret, "utf8") < MIN_JWT_SECRET_BYTES) {
    masalah.push(`JWT_SECRET wajib diisi minimal ${MIN_JWT_SECRET_BYTES} byte`);
  }

  const jwtExpiresIn = (env.JWT_EXPIRES_IN ?? "15m").trim() || "15m";

  const corsRaw = (env.CORS_ORIGIN ?? (nodeEnv === "production" ? "" : "http://localhost:5173")).trim();
  const corsList = corsRaw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  if (corsList.length === 0) {
    masalah.push("CORS_ORIGIN wajib mencantumkan minimal satu origin yang valid");
  }
  const corsOrigins = Object.freeze(corsList);

  const rateLimitWindowMs = bacaAngkaPositif(env, "RATE_LIMIT_WINDOW_MS", 15_000, masalah);
  const rateLimitMax = bacaAngkaPositif(env, "RATE_LIMIT_MAX", 100, masalah);
  const rateLimitWriteMax = bacaAngkaPositif(env, "RATE_LIMIT_WRITE_MAX", 20, masalah);

  if (masalah.length > 0) {
    throw new KonfigurasiError(masalah);
  }

  return Object.freeze({
    nodeEnv,
    port,
    appVersion,
    namaAplikasi,
    databaseUrl,
    logLevel,
    jwtSecret,
    jwtExpiresIn,
    corsOrigins,
    rateLimitWindowMs,
    rateLimitMax,
    rateLimitWriteMax,
  });
};

let cacheKonfigurasi: KonfigurasiAplikasi | null = null;

export const ambilKonfigurasi = (): KonfigurasiAplikasi => {
  if (!cacheKonfigurasi) {
    cacheKonfigurasi = bacaKonfigurasi(process.env);
  }
  return cacheKonfigurasi;
};

export const resetCacheKonfigurasi = (): void => {
  cacheKonfigurasi = null;
};

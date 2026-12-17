import "dotenv/config";

export type LingkunganAplikasi = "development" | "test" | "production";
export type TingkatLog = "debug" | "info" | "warn" | "error";

export interface KonfigurasiAplikasi {
  readonly nodeEnv: LingkunganAplikasi;
  readonly port: number;
  readonly databaseUrl: string;
  readonly logLevel: TingkatLog;
  readonly jwtSecret: string;
  readonly jwtExpiresIn: string;
  readonly corsOrigins: readonly string[];
  readonly rateLimitWindowMs: number;
  readonly rateLimitMax: number;
  readonly rateLimitWriteMax: number;
}

const LINGKUNGAN_VALID = new Set<string>(["development", "test", "production"]);
const LOG_LEVEL_VALID = new Set<string>(["debug", "info", "warn", "error"]);
const MIN_JWT_SECRET_BYTES = 32;

const bacaAngkaPositif = (
  env: NodeJS.ProcessEnv,
  nama: string,
  cadangan: number,
  maks?: number
): number => {
  const mentah = env[nama];
  const nilai = typeof mentah === "string" ? mentah.trim() : "";
  if (nilai === "") return cadangan;

  const angka = Number(nilai);
  if (!Number.isInteger(angka) || angka <= 0 || (maks !== undefined && angka > maks)) {
    const batas = maks !== undefined ? ` (1-${maks})` : "";
    throw new Error(`Konfigurasi ${nama} harus bilangan bulat positif${batas}, diterima "${nilai}"`);
  }
  return angka;
};

/**
 * Membaca dan memvalidasi seluruh variabel environment sekali, lalu membekukannya dengan Object.freeze.
 */
export const muatKonfigurasi = (
  env: NodeJS.ProcessEnv = process.env
): KonfigurasiAplikasi => {
  const nodeEnvRaw = (env.NODE_ENV ?? "development").trim();
  if (!LINGKUNGAN_VALID.has(nodeEnvRaw)) {
    throw new Error(
      `Konfigurasi NODE_ENV harus development, test, atau production, diterima "${nodeEnvRaw}"`
    );
  }

  const logLevelRaw = (env.LOG_LEVEL ?? "info").trim();
  if (!LOG_LEVEL_VALID.has(logLevelRaw)) {
    throw new Error(
      `Konfigurasi LOG_LEVEL harus debug, info, warn, atau error, diterima "${logLevelRaw}"`
    );
  }

  const port = bacaAngkaPositif(env, "PORT", 3012, 65535);

  const databaseUrl = (env.DATABASE_URL ?? "file:./prisma/dev.db").trim();
  if (databaseUrl === "") {
    throw new Error("Konfigurasi DATABASE_URL tidak boleh kosong");
  }

  const jwtSecret = (env.JWT_SECRET ?? "").trim();
  if (Buffer.byteLength(jwtSecret, "utf8") < MIN_JWT_SECRET_BYTES) {
    throw new Error(
      `Konfigurasi JWT_SECRET wajib diisi minimal ${MIN_JWT_SECRET_BYTES} byte`
    );
  }

  const jwtExpiresIn = (env.JWT_EXPIRES_IN ?? "15m").trim() || "15m";

  const corsRaw = env.CORS_ORIGIN ?? "http://localhost:5173";
  const corsOrigins = Object.freeze(
    corsRaw
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
  );

  const rateLimitWindowMs = bacaAngkaPositif(env, "RATE_LIMIT_WINDOW_MS", 15_000);
  const rateLimitMax = bacaAngkaPositif(env, "RATE_LIMIT_MAX", 100);
  const rateLimitWriteMax = bacaAngkaPositif(env, "RATE_LIMIT_WRITE_MAX", 20);

  return Object.freeze({
    nodeEnv: nodeEnvRaw as LingkunganAplikasi,
    port,
    databaseUrl,
    logLevel: logLevelRaw as TingkatLog,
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
    cacheKonfigurasi = muatKonfigurasi(process.env);
  }
  return cacheKonfigurasi;
};

export const resetCacheKonfigurasi = (): void => {
  cacheKonfigurasi = null;
};

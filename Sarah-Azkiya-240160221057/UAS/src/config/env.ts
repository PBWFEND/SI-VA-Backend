export type Lingkungan = "development" | "test" | "production";
export type TingkatLog = "debug" | "info" | "warn" | "error";

export interface Konfigurasi {
  readonly lingkungan: Lingkungan;
  readonly port: number;
  readonly versi: string;
  readonly logLevel: TingkatLog;
  readonly databaseUrl: string;
  readonly corsOrigin: readonly string[];
  readonly rateLimitWindowMs: number;
  readonly rateLimitMax: number;
  readonly authRateLimitMax: number;
  readonly jwtSecret: string;
  readonly jwtExpiresIn: string;
}

export class KonfigurasiError extends Error {
  readonly masalah: readonly string[];

  constructor(masalah: string[]) {
    super(`Konfigurasi environment tidak valid:\n- ${masalah.join("\n- ")}`);
    this.name = "KonfigurasiError";
    this.masalah = Object.freeze([...masalah]);
  }
}

export function samarkanDatabaseUrl(nilai: string): string {
  if (nilai === "") return "(belum diisi)";
  const pola = /^(?<skema>[a-z]+:\/\/)(?<akun>[^@/]+@)?(?<sisa>.*)$/i;
  const cocok = pola.exec(nilai);
  if (cocok?.groups === undefined) return nilai;
  const akun = cocok.groups.akun === undefined ? "" : "***@";
  return `${cocok.groups.skema}${akun}${cocok.groups.sisa}`;
}

function bacaAngkaPositif(
  env: NodeJS.ProcessEnv,
  nama: string,
  cadangan: number,
  maks: number,
  masalah: string[]
): number {
  const raw = typeof env[nama] === "string" ? env[nama]!.trim() : "";
  if (raw === "") return cadangan;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed <= 0 || parsed > maks) {
    masalah.push(`${nama} harus bilangan bulat positif 1-${maks} (diterima "${raw}")`);
    return cadangan;
  }
  return parsed;
}

export function bacaKonfigurasi(env: NodeJS.ProcessEnv = process.env): Konfigurasi {
  const masalah: string[] = [];

  const rawEnv = typeof env.NODE_ENV === "string" ? env.NODE_ENV.trim() : "";
  const envVal = rawEnv === "" ? "development" : rawEnv;
  if (!["development", "test", "production"].includes(envVal)) {
    masalah.push(`NODE_ENV harus development, test, atau production (diterima "${envVal}")`);
  }

  const port = bacaAngkaPositif(env, "PORT", 3016, 65535, masalah);
  const rateLimitWindowMs = bacaAngkaPositif(
    env,
    "RATE_LIMIT_WINDOW_MS",
    15_000,
    3_600_000,
    masalah
  );
  const rateLimitMax = bacaAngkaPositif(env, "RATE_LIMIT_MAX", 100, 100_000, masalah);
  const authRateLimitMax = bacaAngkaPositif(
    env,
    "AUTH_RATE_LIMIT_MAX",
    20,
    10_000,
    masalah
  );

  const rawLog = typeof env.LOG_LEVEL === "string" ? env.LOG_LEVEL.trim() : "";
  const logVal = rawLog === "" ? "info" : rawLog;
  if (!["debug", "info", "warn", "error"].includes(logVal)) {
    masalah.push(`LOG_LEVEL harus debug, info, warn, atau error (diterima "${logVal}")`);
  }

  const rawDb = typeof env.DATABASE_URL === "string" ? env.DATABASE_URL.trim() : "";
  if (envVal === "production" && rawDb === "") {
    masalah.push("DATABASE_URL wajib diisi ketika NODE_ENV=production");
  }
  const databaseUrl = rawDb === "" ? "file:./prisma/dev.db" : rawDb;

  const versi =
    typeof env.APP_VERSION === "string" && env.APP_VERSION.trim() !== ""
      ? env.APP_VERSION.trim()
      : "1.0.0";

  const rawCors =
    typeof env.CORS_ORIGIN === "string" ? env.CORS_ORIGIN.trim() : "http://localhost:5173";
  const corsOrigin = Object.freeze(
    rawCors
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
  );

  const rawJwtSecret = typeof env.JWT_SECRET === "string" ? env.JWT_SECRET.trim() : "";
  if (rawJwtSecret.length < 32) {
    masalah.push("JWT_SECRET wajib diisi minimal 32 karakter");
  }

  const jwtExpiresIn =
    typeof env.JWT_EXPIRES_IN === "string" && env.JWT_EXPIRES_IN.trim() !== ""
      ? env.JWT_EXPIRES_IN.trim()
      : "15m";

  if (masalah.length > 0) {
    throw new KonfigurasiError(masalah);
  }

  return Object.freeze({
    lingkungan: envVal as Lingkungan,
    port,
    versi,
    logLevel: logVal as TingkatLog,
    databaseUrl,
    corsOrigin,
    rateLimitWindowMs,
    rateLimitMax,
    authRateLimitMax,
    jwtSecret: rawJwtSecret,
    jwtExpiresIn,
  });
}

let cached: Konfigurasi | undefined;

export function ambilKonfigurasi(): Konfigurasi {
  if (!cached) {
    cached = bacaKonfigurasi(process.env);
  }
  return cached;
}

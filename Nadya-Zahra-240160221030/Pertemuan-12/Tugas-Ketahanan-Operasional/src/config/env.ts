export type Lingkungan = "development" | "test" | "production";
export type TingkatLog = "debug" | "info" | "warn" | "error";

export interface Konfigurasi {
  readonly nodeEnv: Lingkungan;
  readonly port: number;
  readonly host: string;
  readonly appVersion: string;
  readonly logLevel: TingkatLog;
  readonly databaseUrl: string;
  readonly jwtSecret: string;
  readonly jwtExpiresIn: string;
  readonly corsOrigins: readonly string[];
  readonly rateLimitWindowMs: number;
  readonly rateLimitMax: number;
  readonly authRateLimitWindowMs: number;
  readonly authRateLimitMax: number;
}

export class KonfigurasiError extends Error {
  readonly masalah: readonly string[];

  constructor(masalah: string[]) {
    super(`Konfigurasi environment tidak valid:\n- ${masalah.join("\n- ")}`);
    this.name = "KonfigurasiError";
    this.masalah = Object.freeze([...masalah]);
  }
}

const LINGKUNGAN_VALID: readonly Lingkungan[] = ["development", "test", "production"];
const TINGKAT_LOG_VALID: readonly TingkatLog[] = ["debug", "info", "warn", "error"];
const EXPIRES_IN_PATTERN = /^\d+[smhd]$/;

const bacaString = (env: NodeJS.ProcessEnv, nama: string): string => {
  const nilai = env[nama];
  return typeof nilai === "string" ? nilai.trim() : "";
};

const bacaBilanganPositif = (
  env: NodeJS.ProcessEnv,
  nama: string,
  cadangan: number,
  masalah: string[],
  maks?: number,
): number => {
  const mentah = bacaString(env, nama);
  if (mentah === "") return cadangan;

  if (!/^\d+$/.test(mentah)) {
    masalah.push(`${nama} harus berupa bilangan bulat positif, diterima "${mentah}"`);
    return cadangan;
  }

  const angka = Number(mentah);
  if (!Number.isSafeInteger(angka) || angka <= 0 || (maks !== undefined && angka > maks)) {
    const keteranganBatas = maks !== undefined ? ` antara 1 dan ${maks}` : " positif";
    masalah.push(`${nama} harus berupa bilangan bulat${keteranganBatas}, diterima "${mentah}"`);
    return cadangan;
  }

  return angka;
};

export const samarkanDatabaseUrl = (nilai: string): string => {
  if (nilai === "") return "(belum diisi)";
  const pola = /^(?<skema>[a-z][a-z0-9+.-]*:\/\/)(?<akun>[^@/]+@)?(?<sisa>.*)$/i;
  const cocok = pola.exec(nilai);
  if (cocok?.groups === undefined) return nilai;
  const akun = cocok.groups.akun === undefined ? "" : "***@";
  return `${cocok.groups.skema}${akun}${cocok.groups.sisa}`;
};

export const bacaKonfigurasi = (env: NodeJS.ProcessEnv = process.env): Konfigurasi => {
  const masalah: string[] = [];

  const envMentah = bacaString(env, "NODE_ENV") || "development";
  let nodeEnv: Lingkungan = "development";
  if ((LINGKUNGAN_VALID as readonly string[]).includes(envMentah)) {
    nodeEnv = envMentah as Lingkungan;
  } else {
    masalah.push(
      `NODE_ENV harus salah satu dari ${LINGKUNGAN_VALID.join(", ")}, diterima "${envMentah}"`,
    );
  }

  const port = bacaBilanganPositif(env, "PORT", 3012, masalah, 65535);
  const host = bacaString(env, "HOST") || "127.0.0.1";
  const appVersion = bacaString(env, "APP_VERSION") || "1.0.0";

  const logMentah = bacaString(env, "LOG_LEVEL") || (nodeEnv === "test" ? "error" : "info");
  let logLevel: TingkatLog = "info";
  if ((TINGKAT_LOG_VALID as readonly string[]).includes(logMentah)) {
    logLevel = logMentah as TingkatLog;
  } else {
    masalah.push(
      `LOG_LEVEL harus salah satu dari ${TINGKAT_LOG_VALID.join(", ")}, diterima "${logMentah}"`,
    );
  }

  const dbMentah = bacaString(env, "DATABASE_URL");
  const databaseUrl =
    dbMentah !== "" ? dbMentah : nodeEnv === "production" ? "" : "file:./prisma/dev.db";
  if (databaseUrl === "") {
    masalah.push("DATABASE_URL wajib diisi ketika NODE_ENV=production");
  }

  // Never use a hardcoded fallback secret string! Fail closed when missing or weak.
  const jwtSecret = bacaString(env, "JWT_SECRET");
  if (jwtSecret === "") {
    masalah.push("JWT_SECRET wajib diisi (minimal 32 karakter acak)");
  } else if (jwtSecret.length < 32) {
    masalah.push("JWT_SECRET harus minimal 32 karakter");
  } else if (jwtSecret.includes("GANTI_DENGAN_SECRET")) {
    masalah.push("JWT_SECRET masih menggunakan nilai placeholder dari .env.example");
  }

  const jwtExpiresIn = bacaString(env, "JWT_EXPIRES_IN") || "15m";
  if (!EXPIRES_IN_PATTERN.test(jwtExpiresIn)) {
    masalah.push(`JWT_EXPIRES_IN harus berformat angka + satuan s/m/h/d (contoh: 15m), diterima "${jwtExpiresIn}"`);
  }

  const corsMentah = bacaString(env, "CORS_ORIGIN");
  const corsOrigins =
    corsMentah === ""
      ? ["http://localhost:5173", "http://127.0.0.1:5173"]
      : corsMentah
          .split(",")
          .map((item) => item.trim())
          .filter((item) => item.length > 0 && item !== "*");

  const rateLimitWindowMs = bacaBilanganPositif(env, "RATE_LIMIT_WINDOW_MS", 60_000, masalah);
  const rateLimitMax = bacaBilanganPositif(env, "RATE_LIMIT_MAX", 100, masalah);
  const authRateLimitWindowMs = bacaBilanganPositif(env, "AUTH_RATE_LIMIT_WINDOW_MS", 60_000, masalah);
  const authRateLimitMax = bacaBilanganPositif(env, "AUTH_RATE_LIMIT_MAX", 10, masalah);

  if (masalah.length > 0) {
    throw new KonfigurasiError(masalah);
  }

  return Object.freeze({
    nodeEnv,
    port,
    host,
    appVersion,
    logLevel,
    databaseUrl,
    jwtSecret,
    jwtExpiresIn,
    corsOrigins: Object.freeze(corsOrigins),
    rateLimitWindowMs,
    rateLimitMax,
    authRateLimitWindowMs,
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

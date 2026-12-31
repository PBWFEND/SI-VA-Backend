export interface KonfigurasiP11 {
  readonly port: number;
  readonly host: string;
  readonly databaseUrl: string;
  readonly jwtSecret: string;
  readonly jwtExpiresIn: string;
  readonly corsOrigins: readonly string[];
  readonly rateLimitWindowMs: number;
  readonly rateLimitMax: number;
  readonly authRateLimitWindowMs: number;
  readonly authRateLimitMax: number;
  readonly writeRateLimitWindowMs: number;
  readonly writeRateLimitMax: number;
}

const EXPIRES_IN_PATTERN = /^\d+[smhd]$/;

const bacaString = (env: NodeJS.ProcessEnv, nama: string): string => {
  const nilai = env[nama];
  return typeof nilai === "string" ? nilai.trim() : "";
};

const bacaBilanganPositif = (env: NodeJS.ProcessEnv, nama: string, cadangan: number, maks?: number): number => {
  const mentah = bacaString(env, nama);
  if (mentah === "") return cadangan;
  const angka = Number(mentah);
  if (!/^\d+$/.test(mentah) || !Number.isSafeInteger(angka) || angka <= 0 || (maks !== undefined && angka > maks)) {
    throw new Error(`Konfigurasi ${nama} tidak valid: "${mentah}"`);
  }
  return angka;
};

export const bacaKonfigurasi = (env: NodeJS.ProcessEnv = process.env): KonfigurasiP11 => {
  const port = bacaBilanganPositif(env, "PORT", 3011, 65535);
  const host = bacaString(env, "HOST") || "127.0.0.1";
  const databaseUrl = bacaString(env, "DATABASE_URL") || "file:./prisma/dev.db";

  const jwtSecret = bacaString(env, "JWT_SECRET");
  if (jwtSecret === "" || jwtSecret.length < 32 || jwtSecret.includes("GANTI_DENGAN_SECRET")) {
    throw new Error("JWT_SECRET wajib disetel di environment minimal 32 karakter acak");
  }

  const jwtExpiresIn = bacaString(env, "JWT_EXPIRES_IN") || "15m";
  if (!EXPIRES_IN_PATTERN.test(jwtExpiresIn)) {
    throw new Error(`JWT_EXPIRES_IN tidak valid: "${jwtExpiresIn}"`);
  }

  const corsMentah = bacaString(env, "CORS_ORIGIN");
  const corsOrigins =
    corsMentah === ""
      ? ["http://localhost:5173", "http://127.0.0.1:5173"]
      : corsMentah
          .split(",")
          .map((item) => item.trim())
          .filter((item) => item.length > 0 && item !== "*");

  const rateLimitWindowMs = bacaBilanganPositif(env, "RATE_LIMIT_WINDOW_MS", 60_000);
  const rateLimitMax = bacaBilanganPositif(env, "RATE_LIMIT_MAX", 100);
  const authRateLimitWindowMs = bacaBilanganPositif(env, "AUTH_RATE_LIMIT_WINDOW_MS", 60_000);
  const authRateLimitMax = bacaBilanganPositif(env, "AUTH_RATE_LIMIT_MAX", 10);
  const writeRateLimitWindowMs = bacaBilanganPositif(env, "WRITE_RATE_LIMIT_WINDOW_MS", 60_000);
  const writeRateLimitMax = bacaBilanganPositif(env, "WRITE_RATE_LIMIT_MAX", 15);

  return Object.freeze({
    port,
    host,
    databaseUrl,
    jwtSecret,
    jwtExpiresIn,
    corsOrigins: Object.freeze(corsOrigins),
    rateLimitWindowMs,
    rateLimitMax,
    authRateLimitWindowMs,
    authRateLimitMax,
    writeRateLimitWindowMs,
    writeRateLimitMax,
  });
};

let cacheKonfigurasi: KonfigurasiP11 | undefined;

export const ambilKonfigurasi = (): KonfigurasiP11 => {
  if (cacheKonfigurasi === undefined) {
    cacheKonfigurasi = bacaKonfigurasi(process.env);
  }
  return cacheKonfigurasi;
};

export const resetCacheKonfigurasi = (): void => {
  cacheKonfigurasi = undefined;
};

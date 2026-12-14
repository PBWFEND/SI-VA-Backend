/**
 * Pertemuan 12 — Validasi dan pembacaan konfigurasi environment terpusat (fail-fast saat startup).
 */

import "dotenv/config";

export type NodeEnv = "development" | "test" | "production";
export type TingkatLog = "debug" | "info" | "warn" | "error";

export interface KonfigurasiAplikasi {
  readonly nodeEnv: NodeEnv;
  readonly port: number;
  readonly databaseUrl: string;
  readonly jwtSecret: string;
  readonly jwtExpiresIn: string;
  readonly logLevel: TingkatLog;
  readonly corsOrigins: readonly string[];
  readonly rateLimitWindowMs: number;
  readonly rateLimitMax: number;
  readonly authRateLimitWindowMs: number;
  readonly authRateLimitMax: number;
}

const NODE_ENV_VALID: readonly NodeEnv[] = ["development", "test", "production"];
const LOG_LEVEL_VALID: readonly TingkatLog[] = ["debug", "info", "warn", "error"];

const wajibNonKosong = (env: Record<string, string | undefined>, nama: string): string => {
  const nilai = env[nama]?.trim();
  if (!nilai) {
    throw new Error(`Variabel lingkungan ${nama} wajib diisi dan tidak boleh kosong`);
  }
  return nilai;
};

const bacaAngkaPositif = (
  env: Record<string, string | undefined>,
  nama: string,
  bawaan: number,
  maks?: number
): number => {
  const mentah = env[nama];
  if (mentah === undefined || mentah.trim() === "") {
    return bawaan;
  }

  const angka = Number(mentah.trim());
  if (!Number.isInteger(angka) || angka <= 0 || (maks !== undefined && angka > maks)) {
    throw new Error(
      `Variabel lingkungan ${nama} tidak valid ("${mentah}") — harus bilangan bulat positif${maks !== undefined ? ` (maks ${maks})` : ""}`
    );
  }

  return angka;
};

const bacaPilihan = <T extends string>(
  env: Record<string, string | undefined>,
  nama: string,
  bawaan: T,
  daftar: readonly T[]
): T => {
  const mentah = env[nama]?.trim();
  if (!mentah) {
    return bawaan;
  }

  if (!daftar.includes(mentah as T)) {
    throw new Error(`Variabel lingkungan ${nama} harus salah satu dari: ${daftar.join(", ")}`);
  }

  return mentah as T;
};

const bacaJwtSecret = (env: Record<string, string | undefined>): string => {
  const secret = wajibNonKosong(env, "JWT_SECRET");
  if (Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("Variabel lingkungan JWT_SECRET minimal harus 32 byte agar signature JWT aman");
  }
  return secret;
};

const bacaCorsOrigins = (env: Record<string, string | undefined>): readonly string[] => {
  const mentah = env["CORS_ORIGIN"] ?? "";
  return Object.freeze(
    mentah
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
  );
};

export const muatKonfigurasi = (
  env: Record<string, string | undefined> = process.env
): KonfigurasiAplikasi => {
  const config: KonfigurasiAplikasi = {
    nodeEnv: bacaPilihan(env, "NODE_ENV", "development", NODE_ENV_VALID),
    port: bacaAngkaPositif(env, "PORT", 3012, 65535),
    databaseUrl: wajibNonKosong(env, "DATABASE_URL"),
    jwtSecret: bacaJwtSecret(env),
    jwtExpiresIn: env["JWT_EXPIRES_IN"]?.trim() || "15m",
    logLevel: bacaPilihan(env, "LOG_LEVEL", "info", LOG_LEVEL_VALID),
    corsOrigins: bacaCorsOrigins(env),
    rateLimitWindowMs: bacaAngkaPositif(env, "RATE_LIMIT_WINDOW_MS", 15_000),
    rateLimitMax: bacaAngkaPositif(env, "RATE_LIMIT_MAX", 20),
    authRateLimitWindowMs: bacaAngkaPositif(env, "AUTH_RATE_LIMIT_WINDOW_MS", 60_000),
    authRateLimitMax: bacaAngkaPositif(env, "AUTH_RATE_LIMIT_MAX", 10),
  };

  return Object.freeze(config);
};

export const konfigurasi: KonfigurasiAplikasi = muatKonfigurasi();

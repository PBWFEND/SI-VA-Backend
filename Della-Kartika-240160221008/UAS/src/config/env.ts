import dotenv from "dotenv";
import type { Lingkungan, LogLevel, NodeEnv, TingkatLog } from "./jenis.ts";

export type { Lingkungan, LogLevel, NodeEnv, TingkatLog };

export interface AppConfig {
  NODE_ENV: NodeEnv;
  PORT: number;
  DATABASE_URL: string;
  LOG_LEVEL: LogLevel;
  CORS_ORIGIN: string | undefined;
  SHUTDOWN_TIMEOUT_MS: number;
  APP_NAME: string;
  APP_VERSION: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
}

const VALID_NODE_ENVS: readonly Lingkungan[] = [
  "development",
  "production",
  "test",
];
const VALID_LOG_LEVELS: readonly TingkatLog[] = [
  "debug",
  "info",
  "warn",
  "error",
];

/**
 * Error khusus saat validasi konfigurasi environment gagal.
 * Menyimpan seluruh masalah dalam satu daftar agar dapat diperbaiki sekaligus.
 */
export class KonfigurasiError extends Error {
  public readonly masalah: string[];

  constructor(masalah: string[]) {
    super(`Konfigurasi tidak valid: ${masalah.join("; ")}`);
    this.name = "KonfigurasiError";
    this.masalah = masalah;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class EnvValidationError extends KonfigurasiError {
  public readonly errors: string[];

  constructor(errors: string[]) {
    super(errors);
    this.name = "EnvValidationError";
    this.errors = errors;
  }
}

function bacaTeks(rawEnv: Record<string, string | undefined>, nama: string): string {
  const mentah = rawEnv[nama];
  return typeof mentah === "string" ? mentah.trim() : "";
}

function isValidCorsOrigin(raw: string): boolean {
  if (raw === "*") {
    return true;
  }

  const origins = raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (origins.length === 0) {
    return false;
  }

  return origins.every((origin) => {
    try {
      const parsed = new URL(origin);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  });
}

function isValidDatabaseUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) {
    return false;
  }

  return (
    trimmed.startsWith("file:") ||
    trimmed.startsWith("libsql:") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("postgres:") ||
    trimmed.startsWith("postgresql:")
  );
}

/**
 * Menyamarkan username/password pada URL database sebelum dicetak pada log atau preflight.
 */
export function samarkanDatabaseUrl(nilai: string): string {
  if (nilai.trim() === "") return "(belum diisi)";
  const pola = /^(?<skema>[a-z]+:\/\/)(?<akun>[^@/]+@)?(?<sisa>.*)$/i;
  const cocok = pola.exec(nilai.trim());
  if (cocok?.groups === undefined) return nilai;
  const akun = cocok.groups.akun === undefined ? "" : "***@";
  return `${cocok.groups.skema}${akun}${cocok.groups.sisa}`;
}

/**
 * Membaca dan memvalidasi seluruh konfigurasi environment sekaligus, lalu membekukannya
 * dengan Object.freeze. Pada NODE_ENV=production, DATABASE_URL wajib tersedia.
 */
export function bacaKonfigurasi(
  rawEnv: Record<string, string | undefined> = process.env
): Readonly<AppConfig> {
  const masalah: string[] = [];

  // 1. NODE_ENV (kosong -> development; nilai asing ditolak)
  const rawNodeEnv = bacaTeks(rawEnv, "NODE_ENV");
  let nodeEnv: Lingkungan = "development";
  if (rawNodeEnv !== "") {
    if (!VALID_NODE_ENVS.includes(rawNodeEnv as Lingkungan)) {
      masalah.push(
        `NODE_ENV harus salah satu dari: ${VALID_NODE_ENVS.join(", ")} (diterima "${rawNodeEnv}")`
      );
    } else {
      nodeEnv = rawNodeEnv as Lingkungan;
    }
  }

  // 2. PORT (kosong -> 3015; harus integer TCP 1..65535)
  const rawPort = bacaTeks(rawEnv, "PORT");
  let port = 3015;
  if (rawPort !== "") {
    const parsedPort = Number(rawPort);
    if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
      masalah.push("PORT harus berupa bilangan bulat antara 1 sampai 65535");
    } else {
      port = parsedPort;
    }
  }

  // 3. DATABASE_URL (wajib saat production; selain production memakai default aman file:./prisma/dev.db jika kosong)
  const rawDatabaseUrl = bacaTeks(rawEnv, "DATABASE_URL");
  let databaseUrl = "file:./prisma/dev.db";
  if (rawDatabaseUrl === "") {
    if (nodeEnv === "production") {
      masalah.push("DATABASE_URL wajib diisi ketika NODE_ENV=production");
    }
  } else if (!isValidDatabaseUrl(rawDatabaseUrl)) {
    masalah.push(
      'DATABASE_URL harus diawali skema yang valid ("file:", "libsql:", "http://", "https://", "postgres:", atau "postgresql:")'
    );
  } else {
    databaseUrl = rawDatabaseUrl;
  }

  // 4. LOG_LEVEL (kosong -> info; nilai asing ditolak)
  const rawLogLevel = bacaTeks(rawEnv, "LOG_LEVEL").toLowerCase();
  let logLevel: LogLevel = "info";
  if (rawLogLevel !== "") {
    if (!VALID_LOG_LEVELS.includes(rawLogLevel as LogLevel)) {
      masalah.push(
        `LOG_LEVEL harus salah satu dari: ${VALID_LOG_LEVELS.join(", ")}`
      );
    } else {
      logLevel = rawLogLevel as LogLevel;
    }
  }

  // 5. CORS_ORIGIN (opsional)
  const rawCorsOrigin = bacaTeks(rawEnv, "CORS_ORIGIN");
  if (rawCorsOrigin !== "" && !isValidCorsOrigin(rawCorsOrigin)) {
    masalah.push(
      'CORS_ORIGIN harus berupa "*" atau URL http:// / https:// yang valid'
    );
  }

  // 6. SHUTDOWN_TIMEOUT_MS (opsional, default 10000 ms)
  const rawShutdownTimeout = bacaTeks(rawEnv, "SHUTDOWN_TIMEOUT_MS");
  let shutdownTimeoutMs = 10000;
  if (rawShutdownTimeout !== "") {
    const parsedTimeout = Number(rawShutdownTimeout);
    if (
      !Number.isInteger(parsedTimeout) ||
      parsedTimeout < 100 ||
      parsedTimeout > 120000
    ) {
      masalah.push(
        "SHUTDOWN_TIMEOUT_MS harus berupa bilangan bulat antara 100 sampai 120000 ms"
      );
    } else {
      shutdownTimeoutMs = parsedTimeout;
    }
  }

  const appName =
    bacaTeks(rawEnv, "APP_NAME") || "API Sistem Informasi Absensi Mahasiswa";
  const appVersion = bacaTeks(rawEnv, "APP_VERSION") || "1.0.0";

  // 7. JWT_SECRET (wajib diisi di seluruh lingkungan; minimal 32 karakter saat production)
  const rawJwtSecret = bacaTeks(rawEnv, "JWT_SECRET");
  if (rawJwtSecret === "") {
    masalah.push("JWT_SECRET wajib diisi pada environment variable");
  } else if (nodeEnv === "production" && rawJwtSecret.length < 32) {
    masalah.push("JWT_SECRET minimal 32 karakter ketika NODE_ENV=production");
  }

  // 8. JWT_EXPIRES_IN (opsional, default 15m)
  const jwtExpiresIn = bacaTeks(rawEnv, "JWT_EXPIRES_IN") || "15m";

  if (masalah.length > 0) {
    throw new EnvValidationError(masalah);
  }

  return Object.freeze({
    NODE_ENV: nodeEnv,
    PORT: port,
    DATABASE_URL: databaseUrl,
    LOG_LEVEL: logLevel,
    CORS_ORIGIN: rawCorsOrigin || undefined,
    SHUTDOWN_TIMEOUT_MS: shutdownTimeoutMs,
    APP_NAME: appName,
    APP_VERSION: appVersion,
    JWT_SECRET: rawJwtSecret,
    JWT_EXPIRES_IN: jwtExpiresIn,
  });
}

export function validateEnv(
  rawEnv: Record<string, string | undefined> = process.env
): Readonly<AppConfig> {
  return bacaKonfigurasi(rawEnv);
}

let tersimpan: Readonly<AppConfig> | undefined;

/**
 * Memuat konfigurasi sekali secara malas (lazy) agar skrip preflight dapat
 * menangkap KonfigurasiError dan menampilkannya secara terstruktur.
 */
export function ambilKonfigurasi(): Readonly<AppConfig> {
  if (tersimpan === undefined) {
    dotenv.config({ quiet: true });
    tersimpan = bacaKonfigurasi(process.env);
  }
  return tersimpan;
}

export function resetKonfigurasiCache(): void {
  tersimpan = undefined;
}

export const env: AppConfig = new Proxy({} as AppConfig, {
  get(_target, prop) {
    return ambilKonfigurasi()[prop as keyof AppConfig];
  },
});

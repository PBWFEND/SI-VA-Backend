import "dotenv/config";

export type LogLevel = "debug" | "info" | "warn" | "error" | "silent";

export interface AppConfig {
  nodeEnv: string;
  port: number;
  databaseUrl: string;
  logLevel: LogLevel;
  shutdownTimeoutMs: number;
  corsOrigins: string[];
}

const VALID_LOG_LEVELS: readonly LogLevel[] = ["debug", "info", "warn", "error", "silent"];

function isValidHttpOrigin(origin: string): boolean {
  try {
    const parsed = new URL(origin);
    return (parsed.protocol === "http:" || parsed.protocol === "https:") && parsed.origin === origin;
  } catch {
    return false;
  }
}

export function bacaKonfigurasi(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const errors: string[] = [];
  const isProduction = env.NODE_ENV === "production";

  const rawPort = env.PORT ?? (isProduction ? "" : "3000");
  const portValue = Number(rawPort);
  if (!rawPort || !Number.isInteger(portValue) || portValue < 1 || portValue > 65535) {
    errors.push("PORT wajib berupa bilangan bulat 1-65535");
  }

  const databaseUrl = env.DATABASE_URL?.trim() ?? "";
  if (!databaseUrl) {
    errors.push("DATABASE_URL wajib diisi");
  } else if (!databaseUrl.startsWith("file:")) {
    errors.push("DATABASE_URL harus menggunakan SQLite dengan awalan file:");
  }

  const rawLogLevel = (env.LOG_LEVEL ?? (isProduction ? "" : "info")).toLowerCase();
  if (!(VALID_LOG_LEVELS as readonly string[]).includes(rawLogLevel)) {
    errors.push("LOG_LEVEL wajib salah satu dari: debug, info, warn, error, silent");
  }

  const rawTimeout = env.SHUTDOWN_TIMEOUT_MS ?? (isProduction ? "" : "10000");
  const shutdownTimeoutMs = Number(rawTimeout);
  if (!rawTimeout || !Number.isInteger(shutdownTimeoutMs) || shutdownTimeoutMs < 1000 || shutdownTimeoutMs > 120000) {
    errors.push("SHUTDOWN_TIMEOUT_MS wajib berupa bilangan bulat 1000-120000");
  }

  const rawCors = env.CORS_ORIGIN ?? (isProduction ? "" : "http://localhost:3000");
  const corsOrigins = rawCors
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  if (corsOrigins.length === 0) {
    errors.push("CORS_ORIGIN wajib diisi minimal satu origin");
  } else {
    const invalid = corsOrigins.filter((origin) => !isValidHttpOrigin(origin));
    if (invalid.length > 0) {
      errors.push(`CORS_ORIGIN tidak valid: ${invalid.join(", ")}`);
    }
  }

  if (errors.length > 0) {
    throw new Error(`Kesalahan konfigurasi environment:\n- ${errors.join("\n- ")}`);
  }

  return {
    nodeEnv: env.NODE_ENV ?? "development",
    port: portValue,
    databaseUrl,
    logLevel: rawLogLevel as LogLevel,
    shutdownTimeoutMs,
    corsOrigins,
  };
}

export const config = bacaKonfigurasi();

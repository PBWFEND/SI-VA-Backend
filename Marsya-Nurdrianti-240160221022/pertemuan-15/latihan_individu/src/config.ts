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

  // 1. PORT
  const rawPort = env.PORT ?? (isProduction ? "" : "3000");
  const portValue = Number(rawPort);
  if (!rawPort || !Number.isInteger(portValue) || portValue < 1 || portValue > 65535) {
    errors.push("PORT wajib berupa bilangan bulat 1-65535");
  }

  // 2. DATABASE_URL
  const databaseUrl = env.DATABASE_URL?.trim() ?? "";
  if (!databaseUrl) {
    errors.push("DATABASE_URL wajib diisi");
  } else if (!databaseUrl.startsWith("file:")) {
    errors.push("DATABASE_URL harus menggunakan SQLite dengan awalan file:");
  }

  // 3. LOG_LEVEL
  const rawLogLevel = (env.LOG_LEVEL ?? (isProduction ? "" : "info")).toLowerCase();
  if (!(VALID_LOG_LEVELS as readonly string[]).includes(rawLogLevel)) {
    errors.push("LOG_LEVEL wajib salah satu dari: debug, info, warn, error, silent");
  }

  // 4. SHUTDOWN_TIMEOUT_MS
  const rawTimeout = env.SHUTDOWN_TIMEOUT_MS ?? (isProduction ? "" : "10000");
  const timeoutValue = Number(rawTimeout);
  if (
    !rawTimeout ||
    !Number.isInteger(timeoutValue) ||
    timeoutValue < 1000 ||
    timeoutValue > 120000
  ) {
    errors.push("SHUTDOWN_TIMEOUT_MS wajib berupa bilangan bulat 1000-120000");
  }

  // 5. CORS_ORIGIN (daftar origin dipisahkan koma)
  const rawCors = env.CORS_ORIGIN ?? (isProduction ? "" : "http://localhost:3000");
  const corsOrigins = rawCors
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  if (corsOrigins.length === 0) {
    errors.push("CORS_ORIGIN wajib diisi minimal satu origin (misalnya http://localhost:3000)");
  } else {
    const invalidOrigins = corsOrigins.filter((origin) => !isValidHttpOrigin(origin));
    if (invalidOrigins.length > 0) {
      errors.push(`CORS_ORIGIN tidak valid (${invalidOrigins.join(", ")}); gunakan format http://host[:port] atau https://host[:port]`);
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
    shutdownTimeoutMs: timeoutValue,
    corsOrigins,
  };
}

export const config = bacaKonfigurasi();

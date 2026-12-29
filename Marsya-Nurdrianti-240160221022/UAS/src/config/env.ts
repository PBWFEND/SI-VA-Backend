import "dotenv/config";

export type LogLevel = "debug" | "info" | "warn" | "error" | "silent";

export interface AppConfig {
  nodeEnv: string;
  port: number;
  databaseUrl: string;
  logLevel: LogLevel;
  shutdownTimeoutMs: number;
  corsOrigins: string[];
  jwtSecret: string;
  jwtExpiresIn: string;
  rateLimitWindowMs: number;
  rateLimitMax: number;
  authRateLimitMax: number;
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

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw || raw.trim() === "") return fallback;
  const parsed = Number(raw);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const errors: string[] = [];
  const isProduction = env.NODE_ENV === "production";

  const rawPort = env.PORT ?? (isProduction ? "" : "3000");
  const port = Number(rawPort);
  if (!rawPort || !Number.isInteger(port) || port < 1 || port > 65535) {
    errors.push("PORT wajib berupa bilangan bulat 1-65535");
  }

  const databaseUrl = env.DATABASE_URL?.trim() ?? (isProduction ? "" : "file:./prisma/uas.db");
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

  const rawCors = env.CORS_ORIGIN ?? (isProduction ? "" : "http://localhost:3000,http://localhost:5173");
  const corsOrigins = rawCors
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  if (corsOrigins.length === 0) {
    errors.push("CORS_ORIGIN wajib diisi minimal satu origin");
  } else {
    const invalid = corsOrigins.filter((origin) => !isValidHttpOrigin(origin));
    if (invalid.length > 0) {
      errors.push(`CORS_ORIGIN tidak valid: ${invalid.join(", ")}`);
    }
  }

  const jwtSecret = env.JWT_SECRET?.trim() ?? "";
  if (!jwtSecret || Buffer.byteLength(jwtSecret, "utf8") < 32) {
    errors.push("JWT_SECRET wajib diisi minimal 32 byte");
  }

  const jwtExpiresIn = env.JWT_EXPIRES_IN?.trim() || "15m";

  if (errors.length > 0) {
    throw new Error(`Kesalahan konfigurasi environment:\n- ${errors.join("\n- ")}`);
  }

  return {
    nodeEnv: env.NODE_ENV ?? "development",
    port,
    databaseUrl,
    logLevel: rawLogLevel as LogLevel,
    shutdownTimeoutMs,
    corsOrigins,
    jwtSecret,
    jwtExpiresIn,
    rateLimitWindowMs: parsePositiveInt(env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
    rateLimitMax: parsePositiveInt(env.RATE_LIMIT_MAX, 100),
    authRateLimitMax: parsePositiveInt(env.AUTH_RATE_LIMIT_MAX, 20),
  };
}

let cachedConfig: AppConfig | null = null;

export function getConfig(): AppConfig {
  if (!cachedConfig) {
    cachedConfig = loadConfig();
  }
  return cachedConfig;
}

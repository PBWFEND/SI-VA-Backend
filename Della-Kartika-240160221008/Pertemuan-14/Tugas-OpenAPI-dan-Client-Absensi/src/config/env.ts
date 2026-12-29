import dotenv from "dotenv";

export type NodeEnv = "development" | "production" | "test";
export type LogLevel = "debug" | "info" | "warn" | "error";

export interface AppConfig {
  NODE_ENV: NodeEnv;
  PORT: number;
  DATABASE_URL: string;
  LOG_LEVEL: LogLevel;
  CORS_ORIGIN: string | undefined;
  SHUTDOWN_TIMEOUT_MS: number;
}

const VALID_NODE_ENVS: readonly NodeEnv[] = [
  "development",
  "production",
  "test",
];
const VALID_LOG_LEVELS: readonly LogLevel[] = [
  "debug",
  "info",
  "warn",
  "error",
];

/**
 * Error khusus saat validasi environment variable gagal pada startup aplikasi.
 */
export class EnvValidationError extends Error {
  public readonly errors: string[];

  constructor(errors: string[]) {
    super(
      `Konfigurasi environment tidak valid:\n${errors
        .map((err) => `- ${err}`)
        .join("\n")}`
    );
    this.name = "EnvValidationError";
    this.errors = errors;
    Object.setPrototypeOf(this, new.target.prototype);
  }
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
    trimmed.startsWith("https://")
  );
}

/**
 * Memvalidasi environment variable tanpa membocorkan nilai rahasia pada pesan error.
 */
export function validateEnv(
  rawEnv: Record<string, string | undefined> = process.env
): AppConfig {
  const errors: string[] = [];

  // 1. NODE_ENV
  const rawNodeEnv = rawEnv.NODE_ENV?.trim() || "development";
  if (!VALID_NODE_ENVS.includes(rawNodeEnv as NodeEnv)) {
    errors.push(
      `NODE_ENV harus salah satu dari: ${VALID_NODE_ENVS.join(", ")}`
    );
  }

  // 2. PORT
  const rawPort = rawEnv.PORT?.trim();
  let port = 3015;
  if (rawPort !== undefined && rawPort !== "") {
    const parsedPort = Number(rawPort);
    if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
      errors.push("PORT harus berupa bilangan bulat antara 1 sampai 65535");
    } else {
      port = parsedPort;
    }
  }

  // 3. DATABASE_URL
  const rawDatabaseUrl = rawEnv.DATABASE_URL?.trim();
  if (!rawDatabaseUrl || !isValidDatabaseUrl(rawDatabaseUrl)) {
    errors.push(
      'DATABASE_URL wajib diisi dan harus diawali "file:", "libsql:", "http://", atau "https://"'
    );
  }

  // 4. LOG_LEVEL
  const rawLogLevel = rawEnv.LOG_LEVEL?.trim().toLowerCase() || "info";
  if (!VALID_LOG_LEVELS.includes(rawLogLevel as LogLevel)) {
    errors.push(
      `LOG_LEVEL harus salah satu dari: ${VALID_LOG_LEVELS.join(", ")}`
    );
  }

  // 5. CORS_ORIGIN (opsional)
  const rawCorsOrigin = rawEnv.CORS_ORIGIN?.trim();
  if (
    rawCorsOrigin !== undefined &&
    rawCorsOrigin !== "" &&
    !isValidCorsOrigin(rawCorsOrigin)
  ) {
    errors.push(
      'CORS_ORIGIN harus berupa "*" atau URL http:// / https:// yang valid'
    );
  }

  // 6. SHUTDOWN_TIMEOUT_MS (opsional)
  const rawShutdownTimeout = rawEnv.SHUTDOWN_TIMEOUT_MS?.trim();
  let shutdownTimeoutMs = 10000;
  if (rawShutdownTimeout !== undefined && rawShutdownTimeout !== "") {
    const parsedTimeout = Number(rawShutdownTimeout);
    if (
      !Number.isInteger(parsedTimeout) ||
      parsedTimeout < 100 ||
      parsedTimeout > 120000
    ) {
      errors.push(
        "SHUTDOWN_TIMEOUT_MS harus berupa bilangan bulat antara 100 sampai 120000 ms"
      );
    } else {
      shutdownTimeoutMs = parsedTimeout;
    }
  }

  if (errors.length > 0) {
    throw new EnvValidationError(errors);
  }

  return {
    NODE_ENV: rawNodeEnv as NodeEnv,
    PORT: port,
    DATABASE_URL: rawDatabaseUrl!,
    LOG_LEVEL: rawLogLevel as LogLevel,
    CORS_ORIGIN: rawCorsOrigin || undefined,
    SHUTDOWN_TIMEOUT_MS: shutdownTimeoutMs,
  };
}

function loadEnvConfig(): AppConfig {
  dotenv.config({ quiet: true });
  try {
    return validateEnv(process.env);
  } catch (error) {
    if (error instanceof EnvValidationError) {
      process.stderr.write(
        `${JSON.stringify({
          timestamp: new Date().toISOString(),
          level: "error",
          message: "Aplikasi gagal dijalankan karena konfigurasi environment tidak valid",
          context: { errors: error.errors },
        })}\n`
      );
      process.exit(1);
    }
    throw error;
  }
}

export const env: AppConfig = loadEnvConfig();

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface AppConfig {
  nodeEnv: "development" | "test" | "production";
  port: number;
  databaseUrl: string;
  jwtSecret: string;
  jwtExpiresIn: number;
  corsOrigins: string[];
  logLevel: LogLevel;
  shutdownTimeoutMs: number;
}

const VALID_NODE_ENV = new Set(["development", "test", "production"]);
const VALID_LOG_LEVELS = new Set(["debug", "info", "warn", "error"]);

export const loadConfig = (source: NodeJS.ProcessEnv = process.env): AppConfig => {
  const errors: string[] = [];

  const nodeEnv = (source.NODE_ENV ?? "development").trim();
  if (!VALID_NODE_ENV.has(nodeEnv)) {
    errors.push(`NODE_ENV tidak valid: "${nodeEnv}" (pilihan: development, test, production)`);
  }

  const port = Number(source.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    errors.push(`PORT tidak valid: "${source.PORT}" (harus 1..65535)`);
  }

  const databaseUrl = (source.DATABASE_URL ?? "file:./prisma/dev.db").trim();
  if (!databaseUrl) {
    errors.push("DATABASE_URL wajib diisi");
  }

  const jwtSecret = (source.JWT_SECRET ?? "").trim();
  if (jwtSecret.length < 16) {
    errors.push("JWT_SECRET wajib diset melalui environment (minimal 16 karakter)");
  }

  const jwtExpiresIn = Number(source.JWT_EXPIRES_IN ?? 900);
  if (!Number.isInteger(jwtExpiresIn) || jwtExpiresIn <= 0) {
    errors.push(`JWT_EXPIRES_IN tidak valid: "${source.JWT_EXPIRES_IN}" (harus bilangan bulat positif)`);
  }

  const corsRaw = (source.CORS_ORIGIN ?? "http://localhost:5173").trim();
  const corsOrigins = corsRaw
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  const logLevel = (source.LOG_LEVEL ?? "info").trim().toLowerCase();
  if (!VALID_LOG_LEVELS.has(logLevel)) {
    errors.push(`LOG_LEVEL tidak valid: "${source.LOG_LEVEL}" (pilihan: debug, info, warn, error)`);
  }

  const shutdownTimeoutMs = Number(source.SHUTDOWN_TIMEOUT_MS ?? 5000);
  if (!Number.isInteger(shutdownTimeoutMs) || shutdownTimeoutMs < 100) {
    errors.push(`SHUTDOWN_TIMEOUT_MS tidak valid: "${source.SHUTDOWN_TIMEOUT_MS}" (minimal 100)`);
  }

  if (errors.length > 0) {
    throw new Error(`Konfigurasi environment tidak valid:\n- ${errors.join("\n- ")}`);
  }

  return {
    nodeEnv: nodeEnv as AppConfig["nodeEnv"],
    port,
    databaseUrl,
    jwtSecret,
    jwtExpiresIn,
    corsOrigins,
    logLevel: logLevel as LogLevel,
    shutdownTimeoutMs,
  };
};

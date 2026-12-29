import "dotenv/config";

const errors: string[] = [];
const isProduction = process.env.NODE_ENV === "production";

function readPort(): number {
  const raw = process.env.PORT ?? (isProduction ? "" : "3000");
  const value = Number(raw);
  if (!raw || !Number.isInteger(value) || value < 1 || value > 65535) {
    errors.push("PORT wajib berupa bilangan bulat 1-65535");
    return 3000;
  }
  return value;
}

function readDatabaseUrl(): string {
  const value = process.env.DATABASE_URL?.trim() ?? "";
  if (!value) errors.push("DATABASE_URL wajib diisi");
  else if (!value.startsWith("file:")) errors.push("DATABASE_URL harus menggunakan SQLite dengan awalan file:");
  return value || "file:./prisma/dev.db";
}

function readLogLevel(): "debug" | "info" | "warn" | "error" | "silent" {
  const value = (process.env.LOG_LEVEL ?? (isProduction ? "" : "info")).toLowerCase();
  if (!["debug", "info", "warn", "error", "silent"].includes(value)) {
    errors.push("LOG_LEVEL wajib salah satu dari: debug, info, warn, error, silent");
    return "info";
  }
  return value as "debug" | "info" | "warn" | "error" | "silent";
}

function readShutdownTimeout(): number {
  const raw = process.env.SHUTDOWN_TIMEOUT_MS ?? (isProduction ? "" : "10000");
  const value = Number(raw);
  if (!raw || !Number.isInteger(value) || value < 1000 || value > 120000) {
    errors.push("SHUTDOWN_TIMEOUT_MS wajib berupa bilangan bulat 1000-120000");
    return 10000;
  }
  return value;
}

const port = readPort();
const databaseUrl = readDatabaseUrl();
const logLevel = readLogLevel();
const shutdownTimeoutMs = readShutdownTimeout();
if (errors.length) throw new Error(`Kesalahan konfigurasi environment:\n- ${errors.join("\n- ")}`);

export const config = { port, databaseUrl, logLevel, shutdownTimeoutMs, nodeEnv: process.env.NODE_ENV ?? "development" };

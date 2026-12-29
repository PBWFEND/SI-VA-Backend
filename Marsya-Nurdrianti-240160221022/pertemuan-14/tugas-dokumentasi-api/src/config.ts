import "dotenv/config";

const VALID_LOG_LEVELS = ["debug", "info", "warn", "error", "silent"] as const;

function readPort(value: string | undefined): number {
  const raw = value ?? "3000";
  const port = Number(raw);
  if (raw.trim() === "" || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Konfigurasi PORT harus berupa bilangan bulat 1-65535, diterima "${raw}"`);
  }
  return port;
}

const databaseUrl = process.env.DATABASE_URL ?? "file:./prisma/dev.db";
if (!databaseUrl.startsWith("file:")) {
  throw new Error(
    `Konfigurasi DATABASE_URL harus menggunakan koneksi SQLite file:, diterima "${databaseUrl}"`,
  );
}

const logLevel = (process.env.LOG_LEVEL ?? "info").toLowerCase();
if (!(VALID_LOG_LEVELS as readonly string[]).includes(logLevel)) {
  throw new Error(
    `Konfigurasi LOG_LEVEL harus salah satu dari ${VALID_LOG_LEVELS.join(", ")}, diterima "${process.env.LOG_LEVEL}"`,
  );
}

export const config = { port: readPort(process.env.PORT), databaseUrl, logLevel };

import "dotenv/config";
import { existsSync } from "node:fs";
import path from "node:path";

const errors = [];
const isProduction = process.env.NODE_ENV === "production";

const port = process.env.PORT ?? (isProduction ? "" : "3000");
if (!port || !Number.isInteger(Number(port)) || Number(port) < 1 || Number(port) > 65535) {
  errors.push("PORT wajib berupa bilangan bulat 1-65535");
}

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
if (!databaseUrl) {
  errors.push("DATABASE_URL wajib diisi");
} else if (!databaseUrl.startsWith("file:")) {
  errors.push("DATABASE_URL harus menggunakan SQLite dengan awalan file:");
}

const jwtSecret = process.env.JWT_SECRET?.trim() ?? "";
if (!jwtSecret) {
  errors.push("JWT_SECRET wajib diisi");
} else if (Buffer.byteLength(jwtSecret, "utf8") < 32) {
  errors.push("JWT_SECRET minimal 32 byte");
}

const logLevel = (process.env.LOG_LEVEL ?? (isProduction ? "" : "info")).toLowerCase();
if (!["debug", "info", "warn", "error", "silent"].includes(logLevel)) {
  errors.push("LOG_LEVEL wajib salah satu dari: debug, info, warn, error, silent");
}

const shutdownTimeout = process.env.SHUTDOWN_TIMEOUT_MS ?? (isProduction ? "" : "10000");
if (
  !shutdownTimeout ||
  !Number.isInteger(Number(shutdownTimeout)) ||
  Number(shutdownTimeout) < 1000 ||
  Number(shutdownTimeout) > 120000
) {
  errors.push("SHUTDOWN_TIMEOUT_MS wajib berupa bilangan bulat 1000-120000");
}

const corsOriginRaw = process.env.CORS_ORIGIN ?? (isProduction ? "" : "http://localhost:3000");
const origins = corsOriginRaw
  .split(",")
  .map((item) => item.trim())
  .filter(Boolean);
if (origins.length === 0) {
  errors.push("CORS_ORIGIN wajib diisi minimal satu origin");
} else {
  for (const origin of origins) {
    try {
      const url = new URL(origin);
      if (!["http:", "https:"].includes(url.protocol) || url.origin !== origin) {
        errors.push(`CORS_ORIGIN tidak valid: ${origin}`);
      }
    } catch {
      errors.push(`CORS_ORIGIN tidak valid: ${origin}`);
    }
  }
}

if (isProduction) {
  const distEntry = path.resolve(process.cwd(), "dist/src/server.js");
  if (!existsSync(distEntry)) {
    errors.push("File build dist/src/server.js belum ditemukan. Jalankan npm run build terlebih dahulu");
  }
}

if (errors.length > 0) {
  console.error(`Preflight gagal (${isProduction ? "production" : "development"}). Perbaiki hal berikut:`);
  for (const error of [...new Set(errors)]) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log(
  `Preflight berhasil (${isProduction ? "production" : "development"}): konfigurasi${isProduction ? " dan dist/src/server.js" : ""} valid.`,
);

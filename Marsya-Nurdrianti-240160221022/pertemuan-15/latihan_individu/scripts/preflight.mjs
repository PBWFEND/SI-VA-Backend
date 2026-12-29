import "dotenv/config";
import { existsSync } from "node:fs";
import path from "node:path";

const errors = [];
const production = process.env.NODE_ENV === "production";
const port = process.env.PORT ?? (production ? "" : "3000");
const databaseUrl = process.env.DATABASE_URL?.trim() ?? (production ? "" : "file:./prisma/dev.db");
const logLevel = process.env.LOG_LEVEL ?? (production ? "" : "info");
const shutdownTimeoutRaw =
  process.env.SHUTDOWN_TIMEOUT_MS ?? (production ? "" : "10000");
const corsOriginRaw = process.env.CORS_ORIGIN ?? (production ? "" : "http://localhost:3000");

if (production && !process.env.PORT) errors.push("PORT belum diisi pada mode production");
if (!port || !Number.isInteger(Number(port)) || Number(port) < 1 || Number(port) > 65535) {
  errors.push("PORT harus bilangan bulat 1-65535");
}

if (!databaseUrl) errors.push("DATABASE_URL belum diisi");
else if (!databaseUrl.startsWith("file:")) errors.push("DATABASE_URL harus menggunakan SQLite (file:...)");

if (production && !process.env.LOG_LEVEL) errors.push("LOG_LEVEL belum diisi pada mode production");
if (!logLevel || !["debug", "info", "warn", "error", "silent"].includes(logLevel)) {
  errors.push("LOG_LEVEL harus debug, info, warn, error, atau silent");
}

if (production && !process.env.SHUTDOWN_TIMEOUT_MS) {
  errors.push("SHUTDOWN_TIMEOUT_MS belum diisi pada mode production");
}
if (
  !shutdownTimeoutRaw ||
  !Number.isInteger(Number(shutdownTimeoutRaw)) ||
  Number(shutdownTimeoutRaw) < 1000 ||
  Number(shutdownTimeoutRaw) > 120000
) {
  errors.push("SHUTDOWN_TIMEOUT_MS harus bilangan bulat 1000-120000");
}

const origins = corsOriginRaw
  .split(",")
  .map((item) => item.trim())
  .filter((item) => item.length > 0);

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

if (production) {
  const distEntry = path.resolve(process.cwd(), "dist/server.js");
  if (!existsSync(distEntry)) {
    errors.push("File build dist/server.js belum ditemukan. Jalankan npm run build terlebih dahulu");
  }
}

if (errors.length > 0) {
  console.error(`Preflight gagal (${production ? "production" : "development"}). Perbaiki hal berikut:`);
  for (const error of [...new Set(errors)]) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log(
  `Preflight berhasil (${production ? "production" : "development"}): konfigurasi${production ? " dan dist/server.js" : ""} valid.`
);

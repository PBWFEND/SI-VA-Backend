import "dotenv/config";

const errors = [];
const production = process.env.NODE_ENV === "production";
const port = process.env.PORT;
const databaseUrl = process.env.DATABASE_URL;
const logLevel = process.env.LOG_LEVEL;
const shutdownTimeout = process.env.SHUTDOWN_TIMEOUT_MS;

if (production && !port) errors.push("PORT belum diisi");
if (!port || !Number.isInteger(Number(port)) || Number(port) < 1 || Number(port) > 65535) errors.push("PORT harus bilangan bulat 1-65535");
if (!databaseUrl) errors.push("DATABASE_URL belum diisi");
else if (!databaseUrl.startsWith("file:")) errors.push("DATABASE_URL harus menggunakan SQLite (file:...)");
if (production && !logLevel) errors.push("LOG_LEVEL belum diisi");
if (!logLevel || !["info", "warn", "error", "silent"].includes(logLevel)) errors.push("LOG_LEVEL harus info, warn, error, atau silent");
if (production && !shutdownTimeout) errors.push("SHUTDOWN_TIMEOUT_MS belum diisi");
if (!shutdownTimeout || !Number.isInteger(Number(shutdownTimeout)) || Number(shutdownTimeout) < 1000 || Number(shutdownTimeout) > 120000) errors.push("SHUTDOWN_TIMEOUT_MS harus bilangan bulat 1000-120000");

if (errors.length) {
  console.error("Preflight gagal. Perbaiki konfigurasi berikut:");
  for (const error of [...new Set(errors)]) console.error(`- ${error}`);
  process.exit(1);
}
console.log("Preflight berhasil: konfigurasi valid.");

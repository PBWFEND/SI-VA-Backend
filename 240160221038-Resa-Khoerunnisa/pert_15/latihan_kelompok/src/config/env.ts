
import "dotenv/config";

export type Lingkungan = "development" | "test" | "production";
export type TingkatLog = "debug" | "info" | "warn" | "error";

export type Konfigurasi = {
  nodeEnv: Lingkungan;
  port: number;
  databaseUrl: string;
  logLevel: TingkatLog;
  corsOrigin: string[];
};

export const muatKonfigurasi = (): Konfigurasi => {
  const kesalahan: string[] = [];

  // NODE_ENV
  const nodeEnvMentah = process.env.NODE_ENV?.trim() || "development";
  let nodeEnv: Lingkungan = "development";

  if (
    nodeEnvMentah === "development" ||
    nodeEnvMentah === "test" ||
    nodeEnvMentah === "production"
  ) {
    nodeEnv = nodeEnvMentah;
  } else {
    kesalahan.push("NODE_ENV harus development, test, atau production");
  }

  // PORT
  const portMentah = process.env.PORT?.trim() || "3008";
  const port = Number(portMentah);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    kesalahan.push("PORT harus bilangan bulat antara 1 sampai 65535");
  }

  // DATABASE_URL
  const databaseUrl = process.env.DATABASE_URL?.trim() || "";

  if (!databaseUrl) {
    kesalahan.push("DATABASE_URL wajib diisi");
  }

  // LOG_LEVEL
  const logLevelMentah = process.env.LOG_LEVEL?.trim() || "info";
  let logLevel: TingkatLog = "info";

  if (["debug", "info", "warn", "error"].includes(logLevelMentah)) {
    logLevel = logLevelMentah as TingkatLog;
  } else {
    kesalahan.push("LOG_LEVEL harus debug, info, warn, atau error");
  }

  // CORS_ORIGIN
  const corsOrigin = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (corsOrigin.length === 0) {
    kesalahan.push("CORS_ORIGIN wajib diisi minimal satu origin");
  }

  // Laporkan seluruh kesalahan sekaligus
  if (kesalahan.length > 0) {
    throw new Error(
      `Konfigurasi environment tidak valid:\n- ${kesalahan.join("\n- ")}`
    );
  }

  return {
    nodeEnv,
    port,
    databaseUrl,
    logLevel,
    corsOrigin
  };
};

export const konfigurasi = Object.freeze(muatKonfigurasi());

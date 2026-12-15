export type Lingkungan = "development" | "test" | "production";
export type TingkatLog = "debug" | "info" | "warn" | "error";

export interface Konfigurasi {
  readonly nodeEnv: Lingkungan;
  readonly port: number;
  readonly databaseUrl: string;
  readonly logLevel: TingkatLog;
  readonly corsOrigin: readonly string[];
  readonly jwtSecret: string;
  readonly jwtExpiresIn: string;
}

const VALID_ENVS: readonly string[] = ["development", "test", "production"];
const VALID_LOGS: readonly string[] = ["debug", "info", "warn", "error"];

export function muatKonfigurasi(env: NodeJS.ProcessEnv = process.env): Konfigurasi {
  const masalah: string[] = [];

  const rawEnv = typeof env.NODE_ENV === "string" ? env.NODE_ENV.trim() : "";
  const nodeEnvStr = rawEnv === "" ? "development" : rawEnv;
  if (!VALID_ENVS.includes(nodeEnvStr)) {
    masalah.push(
      `Konfigurasi NODE_ENV harus development, test, atau production (diterima "${nodeEnvStr}")`
    );
  }

  const rawPort = typeof env.PORT === "string" ? env.PORT.trim() : "";
  let port = 3012;
  if (rawPort !== "") {
    const parsed = Number(rawPort);
    if (!Number.isInteger(parsed) || parsed <= 0 || parsed > 65535) {
      masalah.push(
        `Konfigurasi PORT harus bilangan bulat positif 1-65535, diterima "${rawPort}"`
      );
    } else {
      port = parsed;
    }
  }

  const rawDb = typeof env.DATABASE_URL === "string" ? env.DATABASE_URL.trim() : "";
  const databaseUrl = rawDb === "" ? "file:./prisma/dev.db" : rawDb;
  if (nodeEnvStr === "production" && rawDb === "") {
    masalah.push("Konfigurasi DATABASE_URL wajib diisi saat NODE_ENV=production");
  }

  const rawLog = typeof env.LOG_LEVEL === "string" ? env.LOG_LEVEL.trim() : "";
  const logStr = rawLog === "" ? "info" : rawLog;
  if (!VALID_LOGS.includes(logStr)) {
    masalah.push(
      `Konfigurasi LOG_LEVEL harus debug, info, warn, atau error (diterima "${logStr}")`
    );
  }

  const rawCors =
    typeof env.CORS_ORIGIN === "string" ? env.CORS_ORIGIN.trim() : "http://localhost:5173";
  const corsOrigin = Object.freeze(
    rawCors
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
  );

  const rawJwtSecret =
    typeof env.JWT_SECRET === "string" ? env.JWT_SECRET.trim() : "";
  if (rawJwtSecret.length < 32) {
    masalah.push(
      "Konfigurasi JWT_SECRET wajib diisi minimal 32 karakter"
    );
  }

  const jwtExpiresIn =
    typeof env.JWT_EXPIRES_IN === "string" && env.JWT_EXPIRES_IN.trim() !== ""
      ? env.JWT_EXPIRES_IN.trim()
      : "15m";

  if (masalah.length > 0) {
    throw new Error(masalah.join("; "));
  }

  return Object.freeze({
    nodeEnv: nodeEnvStr as Lingkungan,
    port,
    databaseUrl,
    logLevel: logStr as TingkatLog,
    corsOrigin,
    jwtSecret: rawJwtSecret,
    jwtExpiresIn,
  });
}

let cacheKonfigurasi: Konfigurasi | undefined;

export function ambilKonfigurasi(): Konfigurasi {
  if (!cacheKonfigurasi) {
    cacheKonfigurasi = muatKonfigurasi(process.env);
  }
  return cacheKonfigurasi;
}

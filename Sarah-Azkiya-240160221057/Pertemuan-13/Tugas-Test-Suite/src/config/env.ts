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

export function muatKonfigurasi(env: NodeJS.ProcessEnv = process.env): Konfigurasi {
  const masalah: string[] = [];
  const rawEnv = typeof env.NODE_ENV === "string" ? env.NODE_ENV.trim() : "development";
  const nodeEnv = rawEnv === "" ? "development" : rawEnv;
  if (!["development", "test", "production"].includes(nodeEnv)) {
    masalah.push(`NODE_ENV tidak valid: "${nodeEnv}"`);
  }

  const rawPort = typeof env.PORT === "string" ? env.PORT.trim() : "";
  let port = 3013;
  if (rawPort !== "") {
    const parsed = Number(rawPort);
    if (!Number.isInteger(parsed) || parsed <= 0 || parsed > 65535) {
      masalah.push(`PORT tidak valid: "${rawPort}"`);
    } else {
      port = parsed;
    }
  }

  const rawDb = typeof env.DATABASE_URL === "string" ? env.DATABASE_URL.trim() : "";
  const databaseUrl = rawDb === "" ? "file:./prisma/dev.db" : rawDb;
  const rawLog = typeof env.LOG_LEVEL === "string" ? env.LOG_LEVEL.trim() : "info";
  const logLevel = (rawLog === "" ? "info" : rawLog) as TingkatLog;
  if (!["debug", "info", "warn", "error"].includes(logLevel)) {
    masalah.push(`LOG_LEVEL tidak valid: "${logLevel}"`);
  }

  const corsOrigin = Object.freeze(
    (typeof env.CORS_ORIGIN === "string" ? env.CORS_ORIGIN : "http://localhost:5173")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  );

  const jwtSecret = typeof env.JWT_SECRET === "string" ? env.JWT_SECRET.trim() : "";
  if (jwtSecret.length < 32) {
    masalah.push("JWT_SECRET wajib minimal 32 karakter");
  }

  const jwtExpiresIn =
    typeof env.JWT_EXPIRES_IN === "string" && env.JWT_EXPIRES_IN.trim() !== ""
      ? env.JWT_EXPIRES_IN.trim()
      : "15m";

  if (masalah.length > 0) throw new Error(masalah.join("; "));

  return Object.freeze({
    nodeEnv: nodeEnv as Lingkungan,
    port,
    databaseUrl,
    logLevel,
    corsOrigin,
    jwtSecret,
    jwtExpiresIn,
  });
}

let cached: Konfigurasi | undefined;
export function ambilKonfigurasi(): Konfigurasi {
  if (!cached) cached = muatKonfigurasi(process.env);
  return cached;
}

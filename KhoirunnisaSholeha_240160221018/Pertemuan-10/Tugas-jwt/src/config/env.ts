export interface KonfigurasiP10 {
  readonly port: number;
  readonly host: string;
  readonly databaseUrl: string;
  readonly jwtSecret: string;
  readonly jwtExpiresIn: string;
}

const EXPIRES_IN_PATTERN = /^\d+[smhd]$/;

const bacaString = (env: NodeJS.ProcessEnv, nama: string): string => {
  const nilai = env[nama];
  return typeof nilai === "string" ? nilai.trim() : "";
};

export const bacaKonfigurasi = (env: NodeJS.ProcessEnv = process.env): KonfigurasiP10 => {
  const rawPort = bacaString(env, "PORT") || "3010";
  const port = Number(rawPort);
  if (!/^\d+$/.test(rawPort) || !Number.isSafeInteger(port) || port <= 0 || port > 65535) {
    throw new Error(`PORT tidak valid: "${rawPort}"`);
  }

  const host = bacaString(env, "HOST") || "127.0.0.1";
  const databaseUrl = bacaString(env, "DATABASE_URL") || "file:./prisma/dev.db";

  const jwtSecret = bacaString(env, "JWT_SECRET");
  if (jwtSecret === "" || jwtSecret.length < 32 || jwtSecret.includes("GANTI_DENGAN_SECRET")) {
    throw new Error("JWT_SECRET wajib disetel di environment minimal 32 karakter acak");
  }

  const jwtExpiresIn = bacaString(env, "JWT_EXPIRES_IN") || "15m";
  if (!EXPIRES_IN_PATTERN.test(jwtExpiresIn)) {
    throw new Error(`JWT_EXPIRES_IN tidak valid: "${jwtExpiresIn}"`);
  }

  return Object.freeze({
    port,
    host,
    databaseUrl,
    jwtSecret,
    jwtExpiresIn,
  });
};

let cacheKonfigurasi: KonfigurasiP10 | undefined;

export const ambilKonfigurasi = (): KonfigurasiP10 => {
  if (cacheKonfigurasi === undefined) {
    cacheKonfigurasi = bacaKonfigurasi(process.env);
  }
  return cacheKonfigurasi;
};

export const resetCacheKonfigurasi = (): void => {
  cacheKonfigurasi = undefined;
};

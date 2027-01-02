import type { Lingkungan, TingkatLog } from "./jenis.ts";

export class KonfigurasiError extends Error {
  public readonly daftarKesalahan: string[];

  constructor(kesalahan: string[]) {
    super(
      `Konfigurasi tidak valid:\n- ${kesalahan.join("\n- ")}`,
    );
    this.name = "KonfigurasiError";
    this.daftarKesalahan = kesalahan;
  }
}

export type Konfigurasi = {
  NODE_ENV: Lingkungan;
  PORT: number;
  LOG_LEVEL: TingkatLog;
  APP_VERSION: string;
  APP_NAME: string;
  DATABASE_URL: string;
  BATAS_TUTUP_MS: number;
  CORS_ORIGIN: string;
};

export function bacaKonfigurasi(
  env: NodeJS.ProcessEnv = process.env,
): Konfigurasi {
  const kesalahan: string[] = [];

  const lingkungan = env.NODE_ENV ?? "development";

  if (
    lingkungan !== "development" &&
    lingkungan !== "test" &&
    lingkungan !== "production"
  ) {
    kesalahan.push("NODE_ENV tidak valid");
  }

  const port = Number(env.PORT ?? 3015);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    kesalahan.push(
      "PORT harus berupa angka antara 1 sampai 65535",
    );
  }

  const tingkatLog = env.LOG_LEVEL ?? "info";

  if (
    tingkatLog !== "debug" &&
    tingkatLog !== "info" &&
    tingkatLog !== "warn" &&
    tingkatLog !== "error"
  ) {
    kesalahan.push("LOG_LEVEL tidak valid");
  }

  const databaseUrl =
    env.DATABASE_URL ??
    (lingkungan === "production" ? "" : "file:./data/dev.db");

  if (lingkungan === "production" && databaseUrl.trim() === "") {
    kesalahan.push("DATABASE_URL wajib diisi pada production");
  }

  const batasTutup = Number(env.BATAS_TUTUP_MS ?? 10000);

  if (!Number.isInteger(batasTutup) || batasTutup < 1) {
    kesalahan.push(
      "BATAS_TUTUP_MS harus berupa angka bulat minimal 1",
    );
  }

  const corsOrigin = env.CORS_ORIGIN ?? "http://localhost:5173";

  if (corsOrigin.trim() === "") {
    kesalahan.push("CORS_ORIGIN tidak boleh kosong");
  }

  if (kesalahan.length > 0) {
    throw new KonfigurasiError(kesalahan);
  }

  return {
    NODE_ENV: lingkungan as Lingkungan,
    PORT: port,
    LOG_LEVEL: tingkatLog as TingkatLog,
    APP_VERSION: env.APP_VERSION ?? "1.0.0",
    APP_NAME: env.APP_NAME ?? "API Perpustakaan",
    DATABASE_URL: databaseUrl,
    BATAS_TUTUP_MS: batasTutup,
    CORS_ORIGIN: corsOrigin,
  };
}

export function samarkanDatabaseUrl(url: string): string {
  if (url.startsWith("file:")) {
    return url;
  }

  try {
    const parsed = new URL(url);

    if (parsed.password) {
      parsed.password = "***";
    }

    if (parsed.username) {
      parsed.username = "***";
    }

    return parsed.toString();
  } catch {
    return "***";
  }
}

export function ambilKonfigurasi(): Konfigurasi {
  return bacaKonfigurasi();
}

export interface ConfigP15 {
  nodeEnv: "development" | "test" | "production";
  port: number;
  databaseUrl: string;
  corsOrigin: string;
  batasTutupMs: number;
}

const VALID_ENV = new Set(["development", "test", "production"]);

export const samarkanDatabaseUrl = (url: string): string =>
  url.replace(/:\/\/([^:]+):([^@]+)@/, "://$1:***@");

export const bacaKonfigurasi = (source: NodeJS.ProcessEnv = process.env): ConfigP15 => {
  const errors: string[] = [];

  const nodeEnv = (source.NODE_ENV ?? "development").trim();
  if (!VALID_ENV.has(nodeEnv)) {
    errors.push(`NODE_ENV tidak valid: "${nodeEnv}" (pilihan: development, test, production)`);
  }

  const port = Number(source.PORT ?? 3015);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    errors.push(`PORT tidak valid: "${source.PORT}" (harus 1..65535)`);
  }

  const databaseUrl = (source.DATABASE_URL ?? (nodeEnv === "production" ? "" : "file:./prisma/dev.db")).trim();
  if (!databaseUrl) {
    errors.push("DATABASE_URL wajib diisi pada NODE_ENV=production");
  }

  // Variabel baru sesuai Latihan Individu §19.5
  const corsOrigin = (source.CORS_ORIGIN ?? (nodeEnv === "production" ? "" : "http://localhost:5173")).trim();
  if (!corsOrigin) {
    errors.push("CORS_ORIGIN wajib diisi pada NODE_ENV=production");
  }

  const batasTutupMs = Number(source.BATAS_TUTUP_MS ?? 5000);
  if (!Number.isInteger(batasTutupMs) || batasTutupMs < 1) {
    errors.push(`BATAS_TUTUP_MS tidak valid: "${source.BATAS_TUTUP_MS}" (harus bilangan bulat >= 1)`);
  }

  if (errors.length > 0) {
    throw new Error(`Validasi environment gagal:\n- ${errors.join("\n- ")}`);
  }

  return {
    nodeEnv: nodeEnv as ConfigP15["nodeEnv"],
    port,
    databaseUrl,
    corsOrigin,
    batasTutupMs,
  };
};

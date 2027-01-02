import "dotenv/config";

export type NodeEnv = "development" | "test" | "production";
export type LogLevel = "debug" | "info" | "warn" | "error";

const NODE_ENV_VALUES: readonly NodeEnv[] = ["development", "test", "production"];
const LOG_LEVEL_VALUES: readonly LogLevel[] = ["debug", "info", "warn", "error"];

const bacaString = (nama: string, cadangan?: string): string => {
  const mentah = process.env[nama];
  const nilai = typeof mentah === "string" ? mentah.trim() : "";

  if (nilai === "") {
    if (cadangan !== undefined) return cadangan;
    throw new Error(`Konfigurasi ${nama} wajib diisi dan tidak boleh kosong`);
  }

  return nilai;
};

const bacaAngka = (nama: string, cadangan: number, max?: number): number => {
  const mentah = process.env[nama];
  const nilai = typeof mentah === "string" ? mentah.trim() : "";

  if (nilai === "") return cadangan;

  const angka = Number(nilai);
  if (!Number.isInteger(angka) || angka <= 0 || (max !== undefined && angka > max)) {
    const aturan = max !== undefined ? `bilangan bulat 1-${max}` : "bilangan bulat positif";
    throw new Error(`Konfigurasi ${nama} harus ${aturan}, diterima "${nilai}"`);
  }

  return angka;
};

const bacaEnum = <T extends string>(
  nama: string,
  pilihan: readonly T[],
  cadangan: T,
): T => {
  const nilai = bacaString(nama, cadangan);
  if (!pilihan.includes(nilai as T)) {
    throw new Error(
      `Konfigurasi ${nama} harus salah satu dari [${pilihan.join(", ")}], diterima "${nilai}"`,
    );
  }
  return nilai as T;
};

const bacaOrigins = (nama: string, cadangan: string[]): string[] => {
  const mentah = process.env[nama];
  const nilai = typeof mentah === "string" ? mentah.trim() : "";

  if (nilai === "") return cadangan;

  const origins = nilai
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  for (const origin of origins) {
    try {
      const parsed = new URL(origin);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        throw new Error("protocol tidak valid");
      }
    } catch {
      throw new Error(`Konfigurasi ${nama} mengandung URL tidak valid: "${origin}"`);
    }
  }

  return origins;
};

const muatKonfigurasi = () => {
  const jwtSecret = bacaString("JWT_SECRET");
  if (jwtSecret.length < 32) {
    throw new Error("Konfigurasi JWT_SECRET harus minimal 32 karakter");
  }

  const jwtExpiresIn = bacaString("JWT_EXPIRES_IN", "15m");
  if (!/^[1-9]\d*(ms|s|m|h|d)$/.test(jwtExpiresIn)) {
    throw new Error(
      `Konfigurasi JWT_EXPIRES_IN tidak valid: "${jwtExpiresIn}" (contoh: 15m, 1h, 7d)`,
    );
  }

  return {
    nodeEnv: bacaEnum("NODE_ENV", NODE_ENV_VALUES, "development"),
    port: bacaAngka("PORT", 3008, 65535),
    databaseUrl: bacaString("DATABASE_URL"),
    jwtSecret,
    jwtExpiresIn,
    logLevel: bacaEnum("LOG_LEVEL", LOG_LEVEL_VALUES, "info"),
    postBukuRateLimit: bacaAngka("POST_BUKU_RATE_LIMIT", 3),
    authRateLimit: bacaAngka("AUTH_RATE_LIMIT", 10),
    corsOrigins: Object.freeze(
      bacaOrigins("CORS_ORIGINS", ["http://localhost:5173", "http://127.0.0.1:5173"]),
    ),
  };
};

export const konfigurasi = Object.freeze(muatKonfigurasi());

export type NodeEnv = "development" | "test" | "production";
export type LogLevel = "debug" | "info" | "warn" | "error";

export interface Konfigurasi {
  readonly nodeEnv: NodeEnv;
  readonly port: number;
  readonly namaAplikasi: string;
  readonly versi: string;
  readonly databaseUrl: string;
  readonly jwtSecret: string;
  readonly jwtExpiresIn: string;
  readonly logLevel: LogLevel;
  readonly postBukuRateLimit: number;
  readonly authRateLimit: number;
  readonly corsOrigins: readonly string[];
}

const NODE_ENV_VALUES: readonly NodeEnv[] = ["development", "test", "production"];
const LOG_LEVEL_VALUES: readonly LogLevel[] = ["debug", "info", "warn", "error"];
const PLACEHOLDER_JWT_SECRET = "ganti_dengan_secret_acak_minimal_32_karakter";

export class KonfigurasiError extends Error {
  readonly masalah: readonly string[];

  constructor(masalah: readonly string[]) {
    super(`Konfigurasi environment tidak valid:\n- ${masalah.join("\n- ")}`);
    this.name = "KonfigurasiError";
    this.masalah = Object.freeze([...masalah]);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export const samarkanDatabaseUrl = (nilai: string): string => {
  const trimmed = nilai.trim();
  if (trimmed === "") return "(belum diisi)";
  const pola = /^(?<skema>[a-z][a-z0-9+.-]*:\/\/)(?<akun>[^/?#]+@)?(?<sisa>.*)$/i;
  const cocok = pola.exec(trimmed);
  if (cocok?.groups === undefined) return trimmed;
  const akun = cocok.groups.akun === undefined ? "" : "***@";
  return `${cocok.groups.skema}${akun}${cocok.groups.sisa}`;
};

const bacaString = (
  env: NodeJS.ProcessEnv,
  nama: string,
  masalah: string[],
  cadangan?: string,
): string => {
  const mentah = env[nama];
  const nilai = typeof mentah === "string" ? mentah.trim() : "";
  if (nilai === "") {
    if (cadangan !== undefined) return cadangan;
    masalah.push(`Konfigurasi ${nama} wajib diisi dan tidak boleh kosong`);
    return "";
  }
  return nilai;
};

const bacaAngka = (
  env: NodeJS.ProcessEnv,
  nama: string,
  masalah: string[],
  cadangan: number,
  max?: number,
): number => {
  const mentah = env[nama];
  const nilai = typeof mentah === "string" ? mentah.trim() : "";
  if (nilai === "") return cadangan;
  if (!/^\d+$/.test(nilai)) {
    const aturan = max !== undefined ? `bilangan bulat 1-${max}` : "bilangan bulat positif";
    masalah.push(`Konfigurasi ${nama} harus ${aturan}, diterima "${nilai}"`);
    return cadangan;
  }
  const angka = Number(nilai);
  if (!Number.isInteger(angka) || angka <= 0 || (max !== undefined && angka > max)) {
    const aturan = max !== undefined ? `bilangan bulat 1-${max}` : "bilangan bulat positif";
    masalah.push(`Konfigurasi ${nama} harus ${aturan}, diterima "${nilai}"`);
    return cadangan;
  }
  return angka;
};

const bacaEnum = <T extends string>(
  env: NodeJS.ProcessEnv,
  nama: string,
  masalah: string[],
  pilihan: readonly T[],
  cadangan: T,
): T => {
  const nilai = bacaString(env, nama, masalah, cadangan);
  if (!pilihan.includes(nilai as T)) {
    masalah.push(`Konfigurasi ${nama} harus salah satu dari [${pilihan.join(", ")}], diterima "${nilai}"`);
    return cadangan;
  }
  return nilai as T;
};

const bacaOrigins = (
  env: NodeJS.ProcessEnv,
  nama: string,
  masalah: string[],
  cadangan: string[],
): string[] => {
  const mentah = env[nama];
  const nilai = typeof mentah === "string" ? mentah.trim() : "";
  if (nilai === "") return cadangan;
  const origins = nilai.split(",").map((item) => item.trim()).filter(Boolean);
  if (origins.length === 0) {
    masalah.push(`Konfigurasi ${nama} tidak boleh hanya berisi koma/spasi`);
    return cadangan;
  }
  for (const origin of origins) {
    try {
      const parsed = new URL(origin);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        masalah.push(`Konfigurasi ${nama} harus memakai http/https: "${origin}"`);
      }
    } catch {
      masalah.push(`Konfigurasi ${nama} mengandung URL tidak valid: "${origin}"`);
    }
  }
  return origins;
};

export const bacaKonfigurasi = (env: NodeJS.ProcessEnv): Konfigurasi => {
  const masalah: string[] = [];

  const nodeEnv = bacaEnum(env, "NODE_ENV", masalah, NODE_ENV_VALUES, "development");
  const port = bacaAngka(env, "PORT", masalah, 3008, 65535);
  const namaAplikasi = bacaString(env, "APP_NAME", masalah, "rest-api-manajemen-buku");
  const versi = bacaString(env, "APP_VERSION", masalah, "1.0.0");
  const databaseUrl = bacaString(env, "DATABASE_URL", masalah);
  const jwtSecret = bacaString(env, "JWT_SECRET", masalah);

  if (jwtSecret !== "" && jwtSecret.length < 32) {
    masalah.push("Konfigurasi JWT_SECRET harus minimal 32 karakter");
  }
  if (nodeEnv === "production" && jwtSecret === PLACEHOLDER_JWT_SECRET) {
    masalah.push("Konfigurasi JWT_SECRET tidak boleh memakai nilai contoh pada NODE_ENV=production");
  }

  const jwtExpiresIn = bacaString(env, "JWT_EXPIRES_IN", masalah, "15m");
  if (!/^[1-9]\d*(ms|s|m|h|d)$/.test(jwtExpiresIn)) {
    masalah.push(`Konfigurasi JWT_EXPIRES_IN tidak valid: "${jwtExpiresIn}" (contoh: 15m, 1h, 7d)`);
  }

  const logLevel = bacaEnum(env, "LOG_LEVEL", masalah, LOG_LEVEL_VALUES, "info");
  const postBukuRateLimit = bacaAngka(env, "POST_BUKU_RATE_LIMIT", masalah, 3);
  const authRateLimit = bacaAngka(env, "AUTH_RATE_LIMIT", masalah, 10);
  const corsOrigins = Object.freeze(
    bacaOrigins(env, "CORS_ORIGINS", masalah, ["http://localhost:5173", "http://127.0.0.1:5173"]),
  );

  if (masalah.length > 0) {
    throw new KonfigurasiError(masalah);
  }

  return Object.freeze({
    nodeEnv,
    port,
    namaAplikasi,
    versi,
    databaseUrl,
    jwtSecret,
    jwtExpiresIn,
    logLevel,
    postBukuRateLimit,
    authRateLimit,
    corsOrigins,
  });
};

export const ambilKonfigurasi = (): Konfigurasi => bacaKonfigurasi(process.env);

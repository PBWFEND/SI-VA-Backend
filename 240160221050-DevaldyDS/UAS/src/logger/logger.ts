import { konfigurasi, samarkanDatabaseUrl, type LogLevel } from "../config/env.js";

export type TingkatLog = LogLevel;
type Konteks = Record<string, unknown>;

const bobot: Record<TingkatLog, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const KUNCI_SENSITIF = new Set([
  "password",
  "passwordhash",
  "authorization",
  "token",
  "accesstoken",
  "refreshtoken",
  "jwtsecret",
  "jwt_secret",
  "secret",
  "cookie",
  "set-cookie",
  "apikey",
  "api_key",
]);

const KUNCI_DATABASE_URL = new Set(["databaseurl", "database_url"]);

export const redaksi = (nilai: unknown): unknown => {
  if (nilai === null || typeof nilai !== "object") return nilai;
  if (Array.isArray(nilai)) return nilai.map(redaksi);

  const hasil: Record<string, unknown> = {};
  for (const [kunci, isi] of Object.entries(nilai as Record<string, unknown>)) {
    const kunciKecil = kunci.toLowerCase();
    if (KUNCI_SENSITIF.has(kunciKecil)) {
      hasil[kunci] = "[REDACTED]";
    } else if (KUNCI_DATABASE_URL.has(kunciKecil)) {
      hasil[kunci] = typeof isi === "string" ? samarkanDatabaseUrl(isi) : "[REDACTED]";
    } else {
      hasil[kunci] = redaksi(isi);
    }
  }
  return hasil;
};

const tulis = (tingkat: TingkatLog, pesan: string, konteks: Konteks = {}) => {
  if (bobot[tingkat] < bobot[konfigurasi.logLevel]) return;

  const entri = {
    waktu: new Date().toISOString(),
    tingkat,
    pesan,
    ...(redaksi(konteks) as Konteks),
  };
  const teks = `${JSON.stringify(entri)}\n`;

  if (tingkat === "warn" || tingkat === "error") {
    process.stderr.write(teks);
    return;
  }
  process.stdout.write(teks);
};

export const logger = {
  debug: (pesan: string, konteks?: Konteks) => tulis("debug", pesan, konteks),
  info: (pesan: string, konteks?: Konteks) => tulis("info", pesan, konteks),
  warn: (pesan: string, konteks?: Konteks) => tulis("warn", pesan, konteks),
  error: (pesan: string, konteks?: Konteks) => tulis("error", pesan, konteks),
};

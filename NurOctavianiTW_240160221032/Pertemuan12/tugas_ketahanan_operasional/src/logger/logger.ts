import { ambilKonfigurasi, type TingkatLog } from "../config/env.ts";

const BOBOT_TINGKAT: Record<TingkatLog, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const KUNCI_SENSITIF = new Set<string>([
  "password",
  "passwordhash",
  "token",
  "accesstoken",
  "refreshtoken",
  "authorization",
  "jwtsecret",
  "jwt_secret",
  "secret",
  "cookie",
]);

export type KonteksLog = Record<string, unknown>;

/**
 * Menyaring dan menyamarkan nilai kunci sensitif secara rekursif sebelum ditulis ke log.
 */
export const redaksi = (nilai: unknown): unknown => {
  if (nilai === null || typeof nilai !== "object") {
    return nilai;
  }
  if (Array.isArray(nilai)) {
    return nilai.map(redaksi);
  }

  const hasil: Record<string, unknown> = {};
  for (const [kunci, isi] of Object.entries(nilai as Record<string, unknown>)) {
    hasil[kunci] = KUNCI_SENSITIF.has(kunci.toLowerCase()) ? "[REDACTED]" : redaksi(isi);
  }
  return hasil;
};

const ambilLevelAktif = (): TingkatLog => {
  try {
    return ambilKonfigurasi().logLevel;
  } catch {
    const raw = (process.env.LOG_LEVEL ?? "info").trim();
    if (raw === "debug" || raw === "info" || raw === "warn" || raw === "error") {
      return raw;
    }
    return "info";
  }
};

const tulis = (tingkat: TingkatLog, pesan: string, konteks: KonteksLog = {}) => {
  const levelAktif = ambilLevelAktif();
  if (BOBOT_TINGKAT[tingkat] < BOBOT_TINGKAT[levelAktif]) {
    return;
  }

  const entri = {
    waktu: new Date().toISOString(),
    tingkat,
    pesan,
    ...(redaksi(konteks) as KonteksLog),
  };

  const baris = `${JSON.stringify(entri)}\n`;
  if (tingkat === "warn" || tingkat === "error") {
    process.stderr.write(baris);
    return;
  }
  process.stdout.write(baris);
};

export const logger = {
  debug: (pesan: string, konteks?: KonteksLog) => tulis("debug", pesan, konteks),
  info: (pesan: string, konteks?: KonteksLog) => tulis("info", pesan, konteks),
  warn: (pesan: string, konteks?: KonteksLog) => tulis("warn", pesan, konteks),
  error: (pesan: string, konteks?: KonteksLog) => tulis("error", pesan, konteks),
};

export default logger;

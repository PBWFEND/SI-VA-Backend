import { type TingkatLog, ambilKonfigurasi } from "../config/env.ts";

export type KonteksLog = Record<string, unknown>;

const BOBOT_LEVEL: Record<TingkatLog, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const KUNCI_SENSITIF = new Set([
  "password",
  "passwordhash",
  "password_hash",
  "pass",
  "secret",
  "jwt_secret",
  "jwtsecret",
  "token",
  "accesstoken",
  "access_token",
  "refreshtoken",
  "refresh_token",
  "authorization",
  "cookie",
  "set-cookie",
]);

export const redaksi = (nilai: unknown, depth = 0): unknown => {
  if (depth > 6) return "[MAX_DEPTH]";
  if (nilai === null || typeof nilai !== "object") return nilai;
  if (Array.isArray(nilai)) return nilai.map((item) => redaksi(item, depth + 1));

  const hasil: Record<string, unknown> = {};
  for (const [kunci, isi] of Object.entries(nilai as Record<string, unknown>)) {
    if (KUNCI_SENSITIF.has(kunci.toLowerCase())) {
      hasil[kunci] = "[REDACTED]";
    } else {
      hasil[kunci] = redaksi(isi, depth + 1);
    }
  }
  return hasil;
};

const dapatkanLevelAktif = (): TingkatLog => {
  try {
    return ambilKonfigurasi().logLevel;
  } catch {
    const raw = process.env.LOG_LEVEL?.trim();
    if (raw === "debug" || raw === "info" || raw === "warn" || raw === "error") {
      return raw;
    }
    return "info";
  }
};

const tulis = (tingkat: TingkatLog, pesan: string, konteks: KonteksLog = {}): void => {
  const levelAktif = dapatkanLevelAktif();
  if (BOBOT_LEVEL[tingkat] < BOBOT_LEVEL[levelAktif]) return;

  const entri = {
    waktu: new Date().toISOString(),
    tingkat,
    pesan,
    ...(redaksi(konteks) as KonteksLog),
  };

  const teks = `${JSON.stringify(entri)}\n`;
  if (tingkat === "warn" || tingkat === "error") {
    process.stderr.write(teks);
    return;
  }
  process.stdout.write(teks);
};

export const logger = {
  debug: (pesan: string, konteks?: KonteksLog) => tulis("debug", pesan, konteks),
  info: (pesan: string, konteks?: KonteksLog) => tulis("info", pesan, konteks),
  warn: (pesan: string, konteks?: KonteksLog) => tulis("warn", pesan, konteks),
  error: (pesan: string, konteks?: KonteksLog) => tulis("error", pesan, konteks),
};

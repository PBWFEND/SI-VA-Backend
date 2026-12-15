import type { TingkatLog } from "../config/env.ts";

const BOBOT: Record<TingkatLog, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const KUNCI_SENSITIF = new Set([
  "password",
  "passwordhash",
  "token",
  "accesstoken",
  "refreshtoken",
  "authorization",
  "secret",
  "jwtsecret",
  "jwt_secret",
  "cookie",
]);

export function redaksi(nilai: unknown): unknown {
  if (nilai === null || typeof nilai !== "object") return nilai;
  if (Array.isArray(nilai)) return nilai.map(redaksi);

  const hasil: Record<string, unknown> = {};
  for (const [kunci, isi] of Object.entries(nilai as Record<string, unknown>)) {
    if (KUNCI_SENSITIF.has(kunci.toLowerCase())) {
      hasil[kunci] = "[REDACTED]";
    } else {
      hasil[kunci] = redaksi(isi);
    }
  }
  return hasil;
}

function getAktifLevel(): TingkatLog {
  const raw = process.env.LOG_LEVEL;
  if (raw === "debug" || raw === "info" || raw === "warn" || raw === "error") {
    return raw;
  }
  return "info";
}

export function formatLogEntry(
  tingkat: TingkatLog,
  pesan: string,
  konteks: Record<string, unknown> = {}
): string {
  const entri = {
    waktu: new Date().toISOString(),
    tingkat,
    pesan,
    ...(redaksi(konteks) as Record<string, unknown>),
  };
  return JSON.stringify(entri);
}

const tulis = (
  tingkat: TingkatLog,
  pesan: string,
  konteks: Record<string, unknown> = {}
) => {
  const levelAktif = getAktifLevel();
  if (BOBOT[tingkat] < BOBOT[levelAktif]) return;

  const baris = `${formatLogEntry(tingkat, pesan, konteks)}\n`;
  if (tingkat === "warn" || tingkat === "error") {
    process.stderr.write(baris);
    return;
  }
  process.stdout.write(baris);
};

export const logger = {
  debug: (pesan: string, konteks?: Record<string, unknown>) =>
    tulis("debug", pesan, konteks),
  info: (pesan: string, konteks?: Record<string, unknown>) =>
    tulis("info", pesan, konteks),
  warn: (pesan: string, konteks?: Record<string, unknown>) =>
    tulis("warn", pesan, konteks),
  error: (pesan: string, konteks?: Record<string, unknown>) =>
    tulis("error", pesan, konteks),
};

import { ambilKonfigurasi } from "../config/env.ts";
import type { TingkatLog } from "../config/jenis.ts";

export type { TingkatLog };

type Konteks = Record<string, unknown>;

const bobot: Record<TingkatLog, number> = { debug: 10, info: 20, warn: 30, error: 40 };

const KUNCI_SENSITIF = new Set([
  "password",
  "passwordhash",
  "katasandi",
  "token",
  "authorization",
  "secret",
  "jwt_secret",
  "jwtsecret",
  "cookie",
]);

const redaksi = (nilai: unknown): unknown => {
  if (nilai === null || typeof nilai !== "object") return nilai;
  if (Array.isArray(nilai)) return nilai.map(redaksi);

  const hasil: Record<string, unknown> = {};
  for (const [kunci, isi] of Object.entries(nilai as Record<string, unknown>)) {
    hasil[kunci] = KUNCI_SENSITIF.has(kunci.toLowerCase()) ? "[REDACTED]" : redaksi(isi);
  }
  return hasil;
};

const tingkatAktif = (): TingkatLog => {
  try {
    return ambilKonfigurasi().logLevel;
  } catch {
    return "info";
  }
};

const tulis = (tingkat: TingkatLog, pesan: string, konteks: Konteks) => {
  if (bobot[tingkat] < bobot[tingkatAktif()]) return;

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
  debug: (pesan: string, konteks: Konteks = {}) => tulis("debug", pesan, konteks),
  info: (pesan: string, konteks: Konteks = {}) => tulis("info", pesan, konteks),
  warn: (pesan: string, konteks: Konteks = {}) => tulis("warn", pesan, konteks),
  error: (pesan: string, konteks: Konteks = {}) => tulis("error", pesan, konteks),
};

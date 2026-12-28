/**
 * Logger terstruktur berbasis baris JSON (Pertemuan 12).
 * - Format satu baris JSON: waktu, tingkat, pesan, dan konteks.
 * - Level debug/info -> stdout; warn/error -> stderr.
 * - Redaksi rekursif field sensitif menjadi [REDACTED].
 */

import { ambilKonfigurasi } from "../config/env.ts";
import type { TingkatLog } from "../config/jenis.ts";

export type { TingkatLog };
export type KonteksLog = Record<string, unknown>;

const bobot: Record<TingkatLog, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const KUNCI_SENSITIF = new Set([
  "password",
  "katasandi",
  "token",
  "authorization",
  "secret",
  "cookie",
]);

export const redaksi = (nilai: unknown): unknown => {
  if (nilai === null || typeof nilai !== "object") return nilai;
  if (Array.isArray(nilai)) return nilai.map(redaksi);

  const hasil: Record<string, unknown> = {};
  for (const [kunci, isi] of Object.entries(nilai as Record<string, unknown>)) {
    hasil[kunci] = KUNCI_SENSITIF.has(kunci.toLowerCase()) ? "[REDACTED]" : redaksi(isi);
  }
  return hasil;
};

const tulis = (tingkat: TingkatLog, pesan: string, konteks: KonteksLog) => {
  if (bobot[tingkat] < bobot[ambilKonfigurasi().logLevel]) return;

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
  debug: (pesan: string, konteks: KonteksLog = {}) => tulis("debug", pesan, konteks),
  info: (pesan: string, konteks: KonteksLog = {}) => tulis("info", pesan, konteks),
  warn: (pesan: string, konteks: KonteksLog = {}) => tulis("warn", pesan, konteks),
  error: (pesan: string, konteks: KonteksLog = {}) => tulis("error", pesan, konteks),
};

export default logger;

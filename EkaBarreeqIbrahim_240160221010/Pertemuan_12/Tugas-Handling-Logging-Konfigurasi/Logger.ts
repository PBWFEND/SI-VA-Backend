/**
 * Pertemuan 12 — Logger terstruktur JSON dengan redaksi sensitif
 * Identitas: Eka Barreeq Ibrahim | NIM: 240160221010 | Kelas: SI-VA
 */

import { konfigurasi } from "../config/env.ts";

export type TingkatLog = "debug" | "info" | "warn" | "error";

type Konteks = Record<string, unknown>;

const bobot: Record<TingkatLog, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const KUNCI_SENSITIF = new Set([
  "password",
  "katasandi",
  "passwordhash",
  "token",
  "authorization",
  "secret",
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

const tulis = (tingkat: TingkatLog, pesan: string, konteks: Konteks) => {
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
  debug: (pesan: string, konteks: Konteks = {}) => tulis("debug", pesan, konteks),
  info: (pesan: string, konteks: Konteks = {}) => tulis("info", pesan, konteks),
  warn: (pesan: string, konteks: Konteks = {}) => tulis("warn", pesan, konteks),
  error: (pesan: string, konteks: Konteks = {}) => tulis("error", pesan, konteks),
};
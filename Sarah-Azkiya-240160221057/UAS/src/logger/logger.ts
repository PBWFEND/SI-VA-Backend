import type { TingkatLog } from "../config/env.ts";

const BOBOT: Record<TingkatLog, number> = { debug: 10, info: 20, warn: 30, error: 40 };
const SENSITIVE = new Set([
  "password",
  "passwordhash",
  "token",
  "authorization",
  "secret",
  "jwtsecret",
  "jwt_secret",
  "cookie",
]);

export function redaksi(nilai: unknown): unknown {
  if (nilai === null || typeof nilai !== "object") return nilai;
  if (Array.isArray(nilai)) return nilai.map(redaksi);
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(nilai as Record<string, unknown>)) {
    out[k] = SENSITIVE.has(k.toLowerCase()) ? "[REDACTED]" : redaksi(v);
  }
  return out;
}

const tulis = (tingkat: TingkatLog, pesan: string, konteks: Record<string, unknown> = {}) => {
  const raw = process.env.LOG_LEVEL;
  const level: TingkatLog =
    raw === "debug" || raw === "info" || raw === "warn" || raw === "error" ? raw : "info";
  if (BOBOT[tingkat] < BOBOT[level]) return;
  const line = `${JSON.stringify({
    waktu: new Date().toISOString(),
    tingkat,
    pesan,
    ...(redaksi(konteks) as Record<string, unknown>),
  })}\n`;
  if (tingkat === "warn" || tingkat === "error") process.stderr.write(line);
  else process.stdout.write(line);
};

export const logger = {
  debug: (p: string, k?: Record<string, unknown>) => tulis("debug", p, k),
  info: (p: string, k?: Record<string, unknown>) => tulis("info", p, k),
  warn: (p: string, k?: Record<string, unknown>) => tulis("warn", p, k),
  error: (p: string, k?: Record<string, unknown>) => tulis("error", p, k),
};

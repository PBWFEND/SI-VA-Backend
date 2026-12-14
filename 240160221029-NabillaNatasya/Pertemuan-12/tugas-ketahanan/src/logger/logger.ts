/**
 * Pertemuan 12 — Structured JSON Logger dengan penyaringan level log dan redaksi field sensitif.
 */

import { konfigurasi, type TingkatLog } from "../config/env.ts";

const PRIORITAS_LOG: Record<TingkatLog, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const KUNCI_SENSITIF = new Set([
  "password",
  "passwordhash",
  "katasandi",
  "token",
  "accesstoken",
  "refreshtoken",
  "authorization",
  "secret",
  "jwtsecret",
  "jwt_secret",
  "cookie",
]);

const adalahKunciSensitif = (kunci: string): boolean => {
  const normal = kunci.toLowerCase();
  if (KUNCI_SENSITIF.has(normal)) {
    return true;
  }
  return normal.includes("password") || normal.includes("secret") || normal.includes("token");
};

export const redaksi = (nilai: unknown, kedalaman = 0): unknown => {
  if (nilai === null || nilai === undefined) {
    return nilai;
  }

  if (kedalaman > 5) {
    return "[MAX_DEPTH]";
  }

  if (nilai instanceof Date) {
    return nilai.toISOString();
  }

  if (nilai instanceof Error) {
    return {
      name: nilai.name,
      message: nilai.message,
    };
  }

  if (Array.isArray(nilai)) {
    return nilai.map((item) => redaksi(item, kedalaman + 1));
  }

  if (typeof nilai === "object") {
    const hasil: Record<string, unknown> = {};
    for (const [kunci, isi] of Object.entries(nilai as Record<string, unknown>)) {
      if (adalahKunciSensitif(kunci)) {
        hasil[kunci] = "[REDACTED]";
      } else {
        hasil[kunci] = redaksi(isi, kedalaman + 1);
      }
    }
    return hasil;
  }

  return nilai;
};

export interface Logger {
  debug: (pesan: string, konteks?: Record<string, unknown>) => void;
  info: (pesan: string, konteks?: Record<string, unknown>) => void;
  warn: (pesan: string, konteks?: Record<string, unknown>) => void;
  error: (pesan: string, konteks?: Record<string, unknown>) => void;
}

export const buatLogger = (
  levelMinimal: TingkatLog = konfigurasi.logLevel,
  writer?: {
    stdout?: (baris: string) => void;
    stderr?: (baris: string) => void;
  }
): Logger => {
  const tulis = (tingkat: TingkatLog, pesan: string, konteks: Record<string, unknown> = {}) => {
    if (PRIORITAS_LOG[tingkat] < PRIORITAS_LOG[levelMinimal]) {
      return;
    }

    const bersih = (redaksi(konteks) ?? {}) as Record<string, unknown>;
    const payload = {
      waktu: new Date().toISOString(),
      tingkat,
      pesan,
      ...bersih,
    };

    const baris = `${JSON.stringify(payload)}\n`;
    if (tingkat === "warn" || tingkat === "error") {
      (writer?.stderr ?? ((s) => process.stderr.write(s)))(baris);
    } else {
      (writer?.stdout ?? ((s) => process.stdout.write(s)))(baris);
    }
  };

  return {
    debug: (pesan, konteks) => tulis("debug", pesan, konteks),
    info: (pesan, konteks) => tulis("info", pesan, konteks),
    warn: (pesan, konteks) => tulis("warn", pesan, konteks),
    error: (pesan, konteks) => tulis("error", pesan, konteks),
  };
};

export const logger: Logger = buatLogger(konfigurasi.logLevel);

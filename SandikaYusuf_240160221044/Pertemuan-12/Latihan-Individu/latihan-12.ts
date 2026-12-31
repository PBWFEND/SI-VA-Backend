/**
 * Latihan Individu — Pertemuan 12 (Sandika Yusuf Permana - 240160221044)
 *
 * File terpisah ini mendemonstrasikan seluruh 6 instruksi resmi bagian 17
 * materi Pertemuan 12 (termasuk contoh endpoint GET /api/buku/:id terisolasi)
 * tanpa mengubah studi kasus utama mini project (Sistem Informasi Akademik /
 * Manajemen Data Mahasiswa).
 */

import http from "node:http";
import { randomUUID } from "node:crypto";
import { performance } from "node:perf_hooks";

export type KodeError =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "INTERNAL";

export type TingkatLog = "debug" | "info" | "warn" | "error";

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: KodeError;
  readonly details?: unknown;
  readonly isOperational: boolean;

  constructor(
    message: string,
    statusCode: number,
    code: KodeError,
    details?: unknown,
    isOperational = true,
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = isOperational;
  }
}

export const validationError = (details: unknown, pesan = "Data tidak valid"): AppError =>
  new AppError(pesan, 400, "VALIDATION_ERROR", details);

export const notFoundError = (pesan = "Resource tidak ditemukan"): AppError =>
  new AppError(pesan, 404, "NOT_FOUND");

export const conflictError = (pesan = "Data sudah ada"): AppError =>
  new AppError(pesan, 409, "CONFLICT");

// Latihan 2: kode error baru FORBIDDEN beserta fungsi pembuatnya
export const forbiddenError = (pesan = "Anda tidak memiliki izin untuk mengakses resource ini"): AppError =>
  new AppError(pesan, 403, "FORBIDDEN");

const bobotLog: Record<TingkatLog, number> = {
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

export interface LoggerInstance {
  debug: (pesan: string, konteks?: Record<string, unknown>) => string | null;
  info: (pesan: string, konteks?: Record<string, unknown>) => string | null;
  warn: (pesan: string, konteks?: Record<string, unknown>) => string | null;
  error: (pesan: string, konteks?: Record<string, unknown>) => string | null;
}

export const buatLogger = (level: TingkatLog, sink?: (tingkat: TingkatLog, teks: string) => void): LoggerInstance => {
  const tulis = (tingkat: TingkatLog, pesan: string, konteks: Record<string, unknown> = {}): string | null => {
    if (bobotLog[tingkat] < bobotLog[level]) return null;
    const entri = {
      waktu: new Date().toISOString(),
      tingkat,
      pesan,
      ...(redaksi(konteks) as Record<string, unknown>),
    };
    const teks = JSON.stringify(entri);
    if (sink) {
      sink(tingkat, teks);
    } else if (tingkat === "warn" || tingkat === "error") {
      process.stderr.write(`${teks}\n`);
    } else {
      process.stdout.write(`${teks}\n`);
    }
    return teks;
  };

  return {
    debug: (pesan, konteks) => tulis("debug", pesan, konteks),
    info: (pesan, konteks) => tulis("info", pesan, konteks),
    warn: (pesan, konteks) => tulis("warn", pesan, konteks),
    error: (pesan, konteks) => tulis("error", pesan, konteks),
  };
};

// Validasi env untuk Latihan 6
export const validasiPort = (mentah: string | undefined, cadangan = 3012): number => {
  const nilai = typeof mentah === "string" ? mentah.trim() : "";
  if (nilai === "") return cadangan;
  const angka = Number(nilai);
  if (!Number.isInteger(angka) || angka <= 0 || angka > 65535) {
    throw new Error(`Konfigurasi PORT harus bilangan bulat positif (1-65535), diterima "${nilai}"`);
  }
  return angka;
};

// Pemetaan error sederhana untuk latihan GET /api/buku/:id dan FORBIDDEN
export const petakanError = (error: unknown) => {
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      code: error.code,
      message: error.message,
      ...(error.details !== undefined ? { details: error.details } : {}),
    };
  }
  return {
    statusCode: 500,
    code: "INTERNAL" as KodeError,
    message: "Terjadi kesalahan pada server",
  };
};

// Data contoh terisolasi khusus Latihan 1 (bukan mini project utama)
const daftarBukuContoh = [
  { id: 1, judul: "Pemrograman Backend Node.js", penulis: "Tim Pengajar" },
];

export const buatServerLatihan = (logger: LoggerInstance) =>
  http.createServer((req, res) => {
    const requestId = randomUUID();
    const mulai = performance.now();
    res.setHeader("X-Request-Id", requestId);
    res.setHeader("Content-Type", "application/json");

    const kirim = (status: number, body: Record<string, unknown>) => {
      res.statusCode = status;
      res.end(JSON.stringify(body));
      logger.info("request selesai", {
        requestId,
        method: req.method,
        path: req.url,
        status,
        durasiMs: Math.round((performance.now() - mulai) * 100) / 100,
      });
    };

    try {
      const url = req.url ?? "/";

      // Latihan 1: GET /api/buku/:id memakai AppError NOT_FOUND
      const matchBuku = url.match(/^\/api\/buku\/([^/?]+)$/);
      if (req.method === "GET" && matchBuku) {
        const id = Number(matchBuku[1]);
        if (!Number.isInteger(id) || id <= 0) {
          throw validationError({ id: matchBuku[1] }, "ID buku harus berupa bilangan bulat positif");
        }
        const buku = daftarBukuContoh.find((b) => b.id === id);
        if (!buku) {
          throw notFoundError(`Buku dengan ID ${id} tidak ditemukan`);
        }
        return kirim(200, { success: true, data: buku, requestId });
      }

      // Latihan 2: simulasi endpoint yang mengembalikan FORBIDDEN
      if (req.method === "DELETE" && matchBuku) {
        throw forbiddenError("Hanya ADMIN yang boleh menghapus data buku latihan");
      }

      throw notFoundError("Endpoint latihan tidak ditemukan");
    } catch (error) {
      const muatan = petakanError(error);
      if (muatan.statusCode >= 500) {
        logger.error("request gagal", { requestId, statusCode: muatan.statusCode, code: muatan.code });
      } else {
        logger.warn("request ditolak", { requestId, statusCode: muatan.statusCode, code: muatan.code });
      }
      return kirim(muatan.statusCode, {
        success: false,
        code: muatan.code,
        message: muatan.message,
        ...(muatan.details !== undefined ? { details: muatan.details } : {}),
        requestId,
      });
    }
  });

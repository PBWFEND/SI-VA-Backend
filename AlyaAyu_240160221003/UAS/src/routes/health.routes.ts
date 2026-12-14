import { Router } from "express";
import { prisma } from "../../client.ts";
import { ambilKonfigurasi, KonfigurasiError } from "../config/env.ts";
import type { Konfigurasi } from "../config/jenis.ts";
import { hitungUptime, susunKesiapan } from "../health/kesiapan.ts";
import { logger } from "../logger/logger.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

const healthRoutes = Router();
const mulaiPada = Date.now();

const periksaDatabase = async (): Promise<boolean> => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    logger.warn("pemeriksaan database readiness gagal", {
      pesan: error instanceof Error ? error.message : "kesalahan tidak dikenal",
    });
    return false;
  }
};

/** Liveness: hanya memeriksa proses Node/Express berjalan tanpa menyentuh database. */
healthRoutes.get("/health", (request, response) => {
  const requestId = (request as RequestBerId).requestId ?? "-";
  let versi = process.env.APP_VERSION?.trim() || "1.0.0";
  let lingkungan = process.env.NODE_ENV?.trim() || "development";

  try {
    const konfig = ambilKonfigurasi();
    versi = konfig.appVersion;
    lingkungan = konfig.nodeEnv;
  } catch {
    // Tetap kembalikan liveness up selama proses HTTP hidup.
  }

  response.status(200).json({
    success: true,
    data: {
      status: "up",
      versi,
      lingkungan,
      uptimeDetik: hitungUptime(mulaiPada),
    },
    requestId,
  });
});

/** Readiness: memeriksa validitas konfigurasi dan koneksi database SQLite. */
healthRoutes.get("/ready", async (request, response) => {
  const requestId = (request as RequestBerId).requestId ?? "-";
  let konfig: Konfigurasi | undefined;

  try {
    konfig = ambilKonfigurasi();
  } catch (error) {
    const alasan = error instanceof KonfigurasiError ? error.masalah : ["Konfigurasi tidak valid"];
    response.status(503).json({
      success: false,
      data: {
        status: "belum",
        uptimeDetik: hitungUptime(mulaiPada),
        versi: process.env.APP_VERSION?.trim() || "1.0.0",
        lingkungan: process.env.NODE_ENV?.trim() || "development",
        pemeriksaan: { konfigurasi: false, database: false },
        masalah: alasan,
      },
      requestId,
    });
    return;
  }

  const databaseSiap = await periksaDatabase();
  const kesiapan = susunKesiapan(konfig, mulaiPada, databaseSiap);
  const siap = kesiapan.status === "siap";

  response.status(siap ? 200 : 503).json({
    success: siap,
    data: kesiapan,
    requestId,
  });
});

export { healthRoutes };

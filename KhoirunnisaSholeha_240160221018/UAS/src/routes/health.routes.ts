import { Router } from "express";
import { ambilKonfigurasi } from "../config/env.ts";
import { getPrisma } from "../db.ts";
import { susunKesiapan, susunLiveness } from "../health/kesiapan.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

export const buatHealthRoutes = (mulaiPada: number = Date.now()): Router => {
  const router = Router();

  // Liveness: tidak boleh bergantung pada koneksi database.
  router.get("/health", (request, response) => {
    const data = susunLiveness(ambilKonfigurasi(), mulaiPada);
    response.status(200).json({
      success: true,
      message: "Server berjalan",
      data,
      requestId: (request as RequestBerId).requestId ?? "-",
    });
  });

  // Readiness: memeriksa koneksi database dan konfigurasi.
  router.get("/ready", async (request, response) => {
    let databaseOk = false;
    try {
      await getPrisma().$queryRaw`SELECT 1`;
      databaseOk = true;
    } catch {
      databaseOk = false;
    }

    const kesiapan = susunKesiapan(ambilKonfigurasi(), mulaiPada, databaseOk);
    response.status(databaseOk ? 200 : 503).json({
      success: databaseOk,
      message: databaseOk ? "Server siap menerima trafik" : "Database belum siap",
      data: kesiapan,
      requestId: (request as RequestBerId).requestId ?? "-",
    });
  });

  // Backward-compatible endpoint dari Pertemuan 8 UTS.
  router.get("/api/health", async (request, response) => {
    const requestId = (request as RequestBerId).requestId ?? "-";
    try {
      await getPrisma().$queryRaw`SELECT 1`;
      response.status(200).json({
        success: true,
        message: "API dan database terhubung",
        requestId,
      });
    } catch {
      response.status(503).json({
        success: false,
        code: "INTERNAL",
        message: "Koneksi database gagal",
        requestId,
      });
    }
  });

  return router;
};

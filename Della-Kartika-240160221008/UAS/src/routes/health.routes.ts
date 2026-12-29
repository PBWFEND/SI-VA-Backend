import { Router, type Request, type Response } from "express";
import { prisma } from "../config/client.ts";
import { ambilKonfigurasi } from "../config/env.ts";
import { susunKesiapan } from "../health/kesiapan.ts";
import { logger } from "../logger/logger.ts";

const mulaiPada = Date.now();

async function cekKesiapanDatabase(): Promise<boolean> {
  try {
    await prisma.$queryRawUnsafe("SELECT 1");
    return true;
  } catch (error) {
    logger.error("Readiness database check gagal", {
      context: { error },
    });
    return false;
  }
}

/**
 * Membuat router liveness (/health) dan readiness (/ready).
 * Checker database dapat disuntikkan untuk pengujian jalur kegagalan readiness (HTTP 503).
 */
export function buatHealthRoutes(
  cekDatabase: () => Promise<boolean> = cekKesiapanDatabase
): Router {
  const router = Router();

  router.get("/health", (req: Request, res: Response) => {
    const konfigurasi = ambilKonfigurasi();

    res.status(200).json({
      success: true,
      message: "Server beroperasi normal",
      data: {
        status: "ok",
        environment: konfigurasi.NODE_ENV,
        version: konfigurasi.APP_VERSION,
        uptimeDetik: Math.floor(process.uptime()),
        requestId: req.requestId,
        timestamp: new Date().toISOString(),
      },
    });
  });

  router.get("/ready", async (req: Request, res: Response) => {
    const konfigurasi = ambilKonfigurasi();
    const databaseSiap = await cekDatabase();
    const kesiapan = susunKesiapan(konfigurasi, mulaiPada, Date.now(), databaseSiap);

    res.status(kesiapan.status === "siap" ? 200 : 503).json({
      success: kesiapan.status === "siap",
      message:
        kesiapan.status === "siap"
          ? "Instance siap menerima trafik"
          : "Instance belum siap menerima trafik",
      data: {
        ...kesiapan,
        requestId: req.requestId,
      },
    });
  });

  return router;
}

const healthRoutes = buatHealthRoutes();

export { healthRoutes };

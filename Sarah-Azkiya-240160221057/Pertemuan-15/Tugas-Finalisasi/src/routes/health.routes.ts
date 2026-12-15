import { Router } from "express";
import { bacaKonfigurasi } from "../config/env.ts";
import { susunKesiapan, susunLiveness } from "../health/kesiapan.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";
import { prisma } from "../../db.ts";

const mulaiPada = Date.now();

export type ReadinessProbe = () => Promise<boolean>;

const cekDatabaseDefault: ReadinessProbe = async () => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
};

export function createHealthRoutes(cekDb: ReadinessProbe = cekDatabaseDefault): Router {
  const router = Router();

  // Liveness: tidak boleh bergantung pada database
  router.get("/health", (req, res) => {
    const versi = process.env.APP_VERSION ?? "1.0.0";
    res.status(200).json({
      success: true,
      data: susunLiveness(versi),
      requestId: (req as RequestBerId).requestId ?? "-",
    });
  });

  // Readiness: memeriksa konfigurasi dan koneksi database -> 200 atau 503
  router.get("/ready", async (req, res) => {
    try {
      const cfg = bacaKonfigurasi(process.env);
      const dbAktif = await cekDb();
      const kesiapan = susunKesiapan(cfg, mulaiPada, dbAktif);
      res.status(kesiapan.status === "siap" ? 200 : 503).json({
        success: kesiapan.status === "siap",
        data: kesiapan,
        requestId: (req as RequestBerId).requestId ?? "-",
      });
    } catch {
      res.status(503).json({
        success: false,
        data: { status: "belum_siap", database: "terputus" },
        requestId: (req as RequestBerId).requestId ?? "-",
      });
    }
  });

  return router;
}

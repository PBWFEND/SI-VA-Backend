import { Router } from "express";
import { ambilKonfigurasi } from "../config/env.ts";
import { prisma } from "../db/prisma.ts";
import { susunLiveness, susunReadiness } from "../health/kesiapan.ts";
import type { RequestDenganKonteks } from "../middleware/request-context.middleware.ts";

const mulaiPada = Date.now();
const router = Router();

/**
 * Liveness probe: memeriksa proses masih hidup tanpa bergantung pada database.
 */
router.get("/health", (req, res) => {
  const konfigurasi = ambilKonfigurasi();
  const data = susunLiveness(konfigurasi, mulaiPada);
  return res.status(200).json({
    success: true,
    data,
    requestId: (req as RequestDenganKonteks).requestId ?? "-",
  });
});

/**
 * Readiness probe: memeriksa konfigurasi dan koneksi database sebelum menerima trafik.
 */
router.get("/ready", async (req, res) => {
  const konfigurasi = ambilKonfigurasi();
  let dbOk = false;
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbOk = true;
  } catch {
    dbOk = false;
  }

  const kesiapan = susunReadiness(konfigurasi, dbOk, mulaiPada);
  return res.status(kesiapan.status === "siap" ? 200 : 503).json({
    success: kesiapan.status === "siap",
    data: kesiapan,
    requestId: (req as RequestDenganKonteks).requestId ?? "-",
  });
});

router.get("/api/health", async (req, res) => {
  const konfigurasi = ambilKonfigurasi();
  await prisma.$queryRaw`SELECT 1`;
  return res.status(200).json({
    success: true,
    message: "API dan database terhubung",
    versi: konfigurasi.appVersion,
    requestId: (req as RequestDenganKonteks).requestId ?? "-",
  });
});

export { router as healthRoutes };
export default router;

import { Router } from "express";
import { prisma } from "../../client.js";
import { konfigurasi } from "../config/env.js";
import { logger } from "../logger/logger.js";
import { susunKesiapan } from "../health/kesiapan.js";

const healthRoutes = Router();
const mulaiPadaMs = Date.now();

healthRoutes.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API berjalan dengan baik",
    requestId: req.requestId ?? "-",
  });
});

healthRoutes.get("/ready", async (req, res) => {
  const requestId = req.requestId ?? "-";
  const kesiapan = await susunKesiapan({
    lingkungan: konfigurasi.nodeEnv,
    versi: konfigurasi.versi,
    mulaiPadaMs,
    cekDatabase: async () => {
      await prisma.$queryRaw`SELECT 1`;
    },
  });

  if (kesiapan.status === "siap") {
    res.status(200).json({
      success: true,
      data: kesiapan,
      requestId,
    });
    return;
  }

  logger.error("pemeriksaan readiness gagal", {
    requestId,
    database: kesiapan.database,
    lingkungan: kesiapan.lingkungan,
  });

  res.status(503).json({
    success: false,
    code: "SERVICE_UNAVAILABLE",
    message: "Layanan belum siap menerima trafik",
    data: kesiapan,
    requestId,
  });
});

export default healthRoutes;

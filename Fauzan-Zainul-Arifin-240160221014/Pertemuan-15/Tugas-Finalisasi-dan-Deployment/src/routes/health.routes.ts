import { Router, type Request, type Response } from "express";
import { ambilKonfigurasi } from "../config/env.ts";
import { prisma } from "../config/client.ts";
import { hitungUptime, susunKesiapan } from "../health/kesiapan.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

export const buatHealthRoutes = (mulaiPada: number): Router => {
  const router = Router();

  // Liveness: tidak menyentuh database agar platform tahu proses masih hidup
  router.get("/health", (req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      status: "hidup",
      uptimeDetik: hitungUptime(mulaiPada, Date.now()),
      requestId: (req as RequestBerId).requestId ?? "-",
    });
  });

  // Readiness: benar-benar memeriksa koneksi SQLite melalui Prisma (SELECT 1)
  router.get("/ready", async (req: Request, res: Response) => {
    const kesiapan = await susunKesiapan(ambilKonfigurasi(), mulaiPada, async () => {
      await prisma.$queryRawUnsafe("SELECT 1");
      return true;
    });
    const statusCode = kesiapan.status === "siap" ? 200 : 503;
    res.status(statusCode).json({
      success: kesiapan.status === "siap",
      ...kesiapan,
      requestId: (req as RequestBerId).requestId ?? "-",
    });
  });

  return router;
};

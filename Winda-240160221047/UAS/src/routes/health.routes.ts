
import { Router } from "express";
import { ambilKonfigurasi } from "../config/env.ts";
import { susunKesiapan } from "../health/kesiapan.ts";
import { prisma } from "../../client.ts";

const router = Router();

router.get("/health", (_request, response) => {
  response.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

router.get("/ready", async (_request, response) => {
  let storageReady = false;

  try {
    await prisma.$queryRawUnsafe("SELECT 1");
    storageReady = true;
  } catch {
    storageReady = false;
  }

  const hasil = susunKesiapan(
    ambilKonfigurasi(),
    storageReady,
  );

  response.status(hasil.status === "ready" ? 200 : 503).json(hasil);
});

export default router;

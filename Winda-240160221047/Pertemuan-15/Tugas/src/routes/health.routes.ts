import { Router } from "express";
import { ambilKonfigurasi } from "../config/env.ts";
import { susunKesiapan } from "../health/kesiapan.ts";

const router = Router();

router.get("/health", (_request, response) => {
  response.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

router.get("/ready", (_request, response) => {
  const hasil = susunKesiapan(ambilKonfigurasi());

  response.status(hasil.status === "ready" ? 200 : 503).json(hasil);
});

export default router;
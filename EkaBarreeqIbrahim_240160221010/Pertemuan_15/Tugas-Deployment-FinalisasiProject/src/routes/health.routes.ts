import { Router } from "express";
import type { Konfigurasi } from "../config/env.ts";
import { susunKesiapan } from "../health/kesiapan.ts";
export const buatHealthRoutes = (konfigurasi: Konfigurasi, mulaiPada: number) => {
  const router = Router();
  router.get("/health", (_req, res) => { res.status(200).json({ success: true, data: { status: "hidup", aplikasi: konfigurasi.namaAplikasi, versi: konfigurasi.versi } }); });
  router.get("/ready", (_req, res) => {
    const kesiapan = susunKesiapan(konfigurasi, mulaiPada);
    res.status(kesiapan.status === "siap" ? 200 : 503).json({ success: kesiapan.status === "siap", data: kesiapan });
  });
  return router;
};

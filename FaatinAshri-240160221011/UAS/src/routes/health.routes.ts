import { Router } from "express";
import { ambilKonfigurasi } from "../config/env.ts";
import { periksaKesiapan } from "../health/kesiapan.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

const healthRoutes = Router();

healthRoutes.get("/health", (request, response) => {
  const konfigurasi = ambilKonfigurasi();
  response.status(200).json({
    success: true,
    message: "Layanan aktif",
    data: {
      status: "up",
      app: konfigurasi.appName,
      versi: konfigurasi.versi,
      waktu: new Date().toISOString(),
    },
    requestId: (request as RequestBerId).requestId ?? "-",
  });
});

healthRoutes.get("/ready", (request, response) => {
  const konfigurasi = ambilKonfigurasi();
  const kesiapan = periksaKesiapan();
  const siap = kesiapan.status === "siap";
  response.status(siap ? 200 : 503).json({
    success: siap,
    message: siap ? "Layanan siap menerima request" : "Layanan belum siap",
    data: {
      status: kesiapan.status,
      database: kesiapan.database,
      versi: konfigurasi.versi,
    },
    requestId: (request as RequestBerId).requestId ?? "-",
  });
});

export { healthRoutes };

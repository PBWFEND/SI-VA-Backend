/**
 * Pertemuan 15 — Route kesehatan dan kesiapan.
 * Tujuan: menyediakan endpoint yang dibaca platform deployment untuk menentukan
 *         apakah proses hidup dan apakah instance boleh menerima trafik.
 * Cara menjalankan: dipasang oleh app.ts tanpa prefix.
 * Contoh pengujian: GET /health menghasilkan 200; GET /ready menghasilkan status siap.
 */

import { Router } from "express";
import { ambilKonfigurasi } from "../config/env.ts";
import { susunKesiapan } from "../health/kesiapan.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

const healthRoutes = Router();
const mulaiPada = Date.now();

/**
 * Konfigurasi dibaca saat request pertama, bukan saat modul dimuat, agar route
 * tetap dapat dipasang sebelum pemeriksaan environment dijalankan.
 */
const bacaKonfigurasi = () => ambilKonfigurasi();

/**
 * Liveness hanya menyatakan proses masih berjalan. Pemeriksaan ini tidak boleh
 * bergantung pada database, karena kegagalan database tidak berarti proses perlu
 * dijalankan ulang oleh orchestrator.
 */
healthRoutes.get("/health", (request, response) => {
  const konfigurasi = bacaKonfigurasi();
  response.status(200).json({
    success: true,
    data: {
      status: "up",
      versi: konfigurasi.versi,
      lingkungan: konfigurasi.lingkungan,
      uptimeDetik: Math.floor(process.uptime()),
    },
    requestId: (request as RequestBerId).requestId ?? "-",
  });
});

/**
 * Readiness menyatakan kesiapan menerima trafik. Status 503 dipakai ketika
 * pemeriksaan belum terpenuhi, sehingga load balancer berhenti mengirim request
 * ke instance tersebut tanpa mematikan prosesnya.
 */
healthRoutes.get("/ready", (request, response) => {
  const kesiapan = susunKesiapan(bacaKonfigurasi(), mulaiPada);
  response.status(kesiapan.status === "siap" ? 200 : 503).json({
    success: kesiapan.status === "siap",
    data: kesiapan,
    requestId: (request as RequestBerId).requestId ?? "-",
  });
});

export { healthRoutes };

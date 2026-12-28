/**
 * Pertemuan 12 — Proses Server & Penghentian Terkendali (Graceful Shutdown)
 * Identitas: Eka Barreeq Ibrahim | NIM: 240160221010 | Kelas: SI-VA
 */

import { app } from "./app.ts";
import { prisma } from "./client.ts";
import { konfigurasi } from "./src/config/env.ts";
import { logger } from "./src/logger/logger.ts";

const server = app.listen(konfigurasi.port, () => {
  logger.info("server berjalan", {
    port: konfigurasi.port,
    lingkungan: konfigurasi.nodeEnv,
    tingkatLog: konfigurasi.logLevel,
  });
});

const tutupDenganAman = (sinyal: string) => {
  logger.info("sinyal penghentian diterima", { sinyal });

  const batasWaktu = setTimeout(() => {
    logger.error("penghentian melebihi batas waktu, proses dihentikan paksa", { sinyal });
    process.exit(1);
  }, 10_000);

  batasWaktu.unref();

  server.close(() => {
    void prisma.$disconnect().finally(() => {
      clearTimeout(batasWaktu);
      logger.info("server berhenti dengan bersih", { sinyal });
      process.exit(0);
    });
  });
};

process.on("SIGINT", () => tutupDenganAman("SIGINT"));
process.on("SIGTERM", () => tutupDenganAman("SIGTERM"));

process.on("unhandledRejection", (alasan) => {
  logger.error("promise ditolak tanpa penanganan", {
    pesan: alasan instanceof Error ? alasan.message : "nilai bukan Error",
  });
});

process.on("uncaughtException", (error) => {
  logger.error("exception tidak tertangkap, proses dihentikan", {
    pesan: error.message,
    stack: error.stack,
  });
  void prisma.$disconnect().finally(() => process.exit(1));
});
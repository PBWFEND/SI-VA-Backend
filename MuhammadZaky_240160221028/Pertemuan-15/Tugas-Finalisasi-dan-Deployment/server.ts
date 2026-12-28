import { app } from "./app.ts";
import { prisma } from "./client.ts";
import { ambilKonfigurasi } from "./src/config/env.ts";
import { logger } from "./src/logger/logger.ts";

const cfg = ambilKonfigurasi();

const server = app.listen(cfg.port, () => {
  logger.info("server berjalan", {
    port: cfg.port,
    lingkungan: cfg.lingkungan,
    versi: cfg.versi,
    tingkatLog: cfg.logLevel,
    batasTutupMs: cfg.batasTutupMs,
  });
});

let sedangMenutup = false;

const tutupDenganAman = (sinyal: string) => {
  if (sedangMenutup) return;
  sedangMenutup = true;
  logger.info("sinyal penghentian diterima", { sinyal });

  const batasWaktu = setTimeout(() => {
    logger.error("penghentian melebihi batas waktu, proses dihentikan paksa", { sinyal });
    process.exit(1);
  }, cfg.batasTutupMs);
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

import "dotenv/config";
import { ambilKonfigurasi } from "./src/config/env.ts";
import { logger } from "./src/logger/logger.ts";
import { prisma } from "./client.ts";
import { app } from "./app.ts";

const konfigurasi = ambilKonfigurasi();

const server = app.listen(konfigurasi.port, () => {
  logger.info("server dimulai", {
    port: konfigurasi.port,
    nodeEnv: konfigurasi.nodeEnv,
    logLevel: konfigurasi.logLevel,
  });
});

let sedangMenutup = false;

const tutupDenganAman = (sinyal: string) => {
  if (sedangMenutup) return;
  sedangMenutup = true;
  logger.info("sinyal penghentian diterima", { sinyal });

  const batasWaktu = setTimeout(() => {
    logger.error("penghentian melebihi batas waktu, proses dihentikan paksa", {
      sinyal,
    });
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

process.on("SIGTERM", () => tutupDenganAman("SIGTERM"));
process.on("SIGINT", () => tutupDenganAman("SIGINT"));

process.on("unhandledRejection", (reason) => {
  logger.error("unhandledRejection terdeteksi", {
    reason: reason instanceof Error ? reason.message : String(reason),
  });
});

process.on("uncaughtException", (error) => {
  logger.error("uncaughtException terdeteksi, menghentikan proses", {
    errorName: error.name,
    errorMessage: error.message,
  });
  void prisma.$disconnect().finally(() => {
    process.exit(1);
  });
});

import { app } from "./app.ts";
import { prisma } from "./client.ts";
import { konfigurasi } from "./src/config/env.ts";
import { logger } from "./src/logger/logger.ts";

const server = app.listen(konfigurasi.port, () => {
  logger.info("Server berjalan", {
    port: konfigurasi.port,
    lingkungan: konfigurasi.nodeEnv,
    tingkatLog: konfigurasi.logLevel,
  });
});

let sedangMenutup = false;

const tutupDenganAman = (sinyal: string) => {
  if (sedangMenutup) return;

  sedangMenutup = true;

  logger.info("Sinyal penghentian diterima", { sinyal });

  const batasWaktu = setTimeout(() => {
    logger.error("Batas waktu penghentian server terlampaui");
    process.exit(1);
  }, 10000);

  batasWaktu.unref();

  server.close(() => {
    void prisma.$disconnect().finally(() => {
      clearTimeout(batasWaktu);
      logger.info("Server berhenti dengan bersih", { sinyal });
      process.exit(0);
    });
  });
};

process.on("SIGINT", () => tutupDenganAman("SIGINT"));
process.on("SIGTERM", () => tutupDenganAman("SIGTERM"));

process.on("unhandledRejection", (alasan) => {
  logger.error("Unhandled promise rejection", {
    alasan: String(alasan),
  });
});

process.on("uncaughtException", (error) => {
  logger.error("Uncaught exception", {
    pesan: error.message,
    stack: error.stack,
  });

  void prisma.$disconnect().finally(() => process.exit(1));
});

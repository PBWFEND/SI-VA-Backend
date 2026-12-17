import { ambilKonfigurasi } from "./src/config/env.ts";
import { logger } from "./src/logger/logger.ts";
import app from "./app.ts";
import { prisma } from "./client.ts";

// Validasi konfigurasi paling awal sebelum membuka port.
const konfigurasi = ambilKonfigurasi();

const server = app.listen(konfigurasi.port, () => {
  logger.info("server berjalan", {
    port: konfigurasi.port,
    nodeEnv: konfigurasi.nodeEnv,
    logLevel: konfigurasi.logLevel,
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

process.on("unhandledRejection", (reason) => {
  logger.error("unhandledRejection terdeteksi", {
    reason: reason instanceof Error ? reason.message : String(reason),
    stack: reason instanceof Error ? reason.stack : undefined,
  });
});

process.on("uncaughtException", (error) => {
  logger.error("uncaughtException terdeteksi, menghentikan proses", {
    errorName: error.name,
    errorMessage: error.message,
    stack: error.stack,
  });
  server.close(() => {
    void prisma.$disconnect().finally(() => {
      process.exit(1);
    });
  });
});

export default server;

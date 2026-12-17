import { ambilKonfigurasi } from "./src/config/env.ts";
import { logger } from "./src/logger/logger.ts";
import app from "./app.ts";
import { prisma } from "./src/db/prisma.ts";

const BATAS_TUTUP_MS = 10_000;
const konfigurasi = ambilKonfigurasi();

const server = app.listen(konfigurasi.port, () => {
  logger.info("server berjalan", {
    aplikasi: konfigurasi.namaAplikasi,
    versi: konfigurasi.appVersion,
    port: konfigurasi.port,
    nodeEnv: konfigurasi.nodeEnv,
    logLevel: konfigurasi.logLevel,
  });
});

const tutupServer = (sinyal: NodeJS.Signals): void => {
  logger.info("sinyal penghentian diterima", { sinyal });

  const paksa = setTimeout(() => {
    logger.error("penghentian melebihi batas waktu, proses dihentikan paksa", { sinyal });
    process.exit(1);
  }, BATAS_TUTUP_MS);

  paksa.unref();

  server.close((galat) => {
    void prisma.$disconnect().finally(() => {
      clearTimeout(paksa);
      if (galat !== undefined && galat !== null) {
        logger.error("gagal menutup server dengan bersih", {
          sinyal,
          errorMessage: galat.message,
        });
        process.exit(1);
      }
      logger.info("server berhenti dengan bersih", { sinyal });
      process.exit(0);
    });
  });
};

process.on("SIGTERM", tutupServer);
process.on("SIGINT", tutupServer);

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
  server.close(() => {
    void prisma.$disconnect().finally(() => process.exit(1));
  });
});

export default server;

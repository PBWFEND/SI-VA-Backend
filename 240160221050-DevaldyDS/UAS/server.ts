import { konfigurasi } from "./src/config/env.js";
import app from "./app.js";
import { prisma } from "./client.js";
import { logger } from "./src/logger/logger.js";

const BATAS_TUTUP_MS = 10_000;

const server = app.listen(konfigurasi.port, () => {
  logger.info("server berjalan", {
    namaAplikasi: konfigurasi.namaAplikasi,
    versi: konfigurasi.versi,
    url: `http://localhost:${konfigurasi.port}`,
    env: konfigurasi.nodeEnv,
    logLevel: konfigurasi.logLevel,
    databaseUrl: konfigurasi.databaseUrl,
  });
});

server.on("error", (error) => {
  logger.error("gagal menjalankan server", {
    errorName: error.name,
    message: error.message,
  });
  process.exit(1);
});

let sedangBerhenti = false;

const tutupDenganAman = (sinyal: string, exitCode = 0) => {
  if (sedangBerhenti) return;
  sedangBerhenti = true;

  logger.info("sinyal penghentian diterima", { sinyal, batasMs: BATAS_TUTUP_MS });

  const batasWaktu = setTimeout(() => {
    logger.error("penghentian melebihi batas waktu, proses dihentikan paksa", { sinyal });
    process.exit(1);
  }, BATAS_TUTUP_MS);

  batasWaktu.unref();

  server.close((galat) => {
    const kodeAkhir = galat ? 1 : exitCode;
    if (galat) {
      logger.error("gagal menutup server HTTP", {
        sinyal,
        errorName: galat.name,
        message: galat.message,
      });
    }
    void prisma.$disconnect().finally(() => {
      clearTimeout(batasWaktu);
      logger.info("server berhenti dengan bersih", { sinyal });
      process.exit(kodeAkhir);
    });
  });
};

process.on("SIGINT", () => tutupDenganAman("SIGINT", 0));
process.on("SIGTERM", () => tutupDenganAman("SIGTERM", 0));

process.on("unhandledRejection", (reason) => {
  logger.error("unhandledRejection terdeteksi", {
    errorName: reason instanceof Error ? reason.name : "UnhandledRejection",
    message: reason instanceof Error ? reason.message : String(reason),
    stack: reason instanceof Error ? reason.stack : undefined,
  });
});

process.on("uncaughtException", (error) => {
  logger.error("uncaughtException terdeteksi", {
    errorName: error.name,
    message: error.message,
    stack: error.stack,
  });
  tutupDenganAman("uncaughtException", 1);
});

import { konfigurasi } from "./src/config/env.js";
import app from "./app.js";
import { prisma } from "./client.js";
import { logger } from "./src/logger/logger.js";

const server = app.listen(konfigurasi.port, () => {
  logger.info("server berjalan", {
    url: `http://localhost:${konfigurasi.port}`,
    env: konfigurasi.nodeEnv,
    logLevel: konfigurasi.logLevel,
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
      process.exit(exitCode);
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

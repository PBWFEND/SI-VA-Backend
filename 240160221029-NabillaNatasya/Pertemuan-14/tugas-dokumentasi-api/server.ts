/**
 * Pertemuan 12 — Entry point server dengan konfigurasi tervalidasi, graceful shutdown,
 * dan handler rejection/exception tak tertangani.
 */

import { app } from "./app.ts";
import { prisma } from "./src/config/client.ts";
import { konfigurasi } from "./src/config/env.ts";
import { logger } from "./src/logger/logger.ts";

const server = app.listen(konfigurasi.port, () => {
  logger.info("server berjalan", {
    port: konfigurasi.port,
    nodeEnv: konfigurasi.nodeEnv,
    logLevel: konfigurasi.logLevel,
  });
});

let sedangMematikan = false;

const matikanRapi = (sinyal: string, kodeKeluar = 0) => {
  if (sedangMematikan) return;
  sedangMematikan = true;

  logger.info("memulai graceful shutdown", { sinyal, kodeKeluar });

  const batasWaktu = setTimeout(() => {
    logger.error("shutdown melewati batas waktu 10 detik, keluar paksa");
    process.exit(1);
  }, 10_000);
  batasWaktu.unref();

  server.close(async (errServer) => {
    if (errServer) {
      logger.error("gagal menutup HTTP server", { error: errServer.message });
    }
    try {
      await prisma.$disconnect();
      logger.info("koneksi database ditutup rapi");
      process.exit(kodeKeluar);
    } catch (errDb) {
      logger.error("gagal menutup koneksi database", { error: errDb });
      process.exit(1);
    }
  });
};

process.on("SIGINT", () => matikanRapi("SIGINT", 0));
process.on("SIGTERM", () => matikanRapi("SIGTERM", 0));

process.on("unhandledRejection", (reason) => {
  logger.error("unhandledRejection terdeteksi", {
    reason: reason instanceof Error ? { name: reason.name, message: reason.message, stack: reason.stack } : reason,
  });
  matikanRapi("unhandledRejection", 1);
});

process.on("uncaughtException", (err) => {
  logger.error("uncaughtException terdeteksi, mematikan proses", {
    errName: err.name,
    errMessage: err.message,
    stack: err.stack,
  });
  matikanRapi("uncaughtException", 1);
});

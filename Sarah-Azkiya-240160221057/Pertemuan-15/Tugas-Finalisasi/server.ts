import "dotenv/config";
import { ambilKonfigurasi } from "./src/config/env.ts";
import { logger } from "./src/logger/logger.ts";
import { prisma } from "./db.ts";
import { app } from "./app.ts";

const BATAS_TUTUP_MS = Number(process.env.BATAS_TUTUP_MS ?? 10_000);
const konfigurasi = ambilKonfigurasi();

const server = app.listen(konfigurasi.port, () => {
  logger.info("server dimulai", {
    port: konfigurasi.port,
    lingkungan: konfigurasi.lingkungan,
    versi: konfigurasi.versi,
  });
});

let sedangTutup = false;

const tutupServer = (sinyal: string): void => {
  if (sedangTutup) return;
  sedangTutup = true;
  logger.info("sinyal penghentian diterima", { sinyal });

  const paksa = setTimeout(() => {
    logger.error("penghentian paksa melewati batas waktu", { sinyal });
    process.exit(1);
  }, BATAS_TUTUP_MS);
  paksa.unref();

  server.close((galat) => {
    void prisma.$disconnect().finally(() => {
      clearTimeout(paksa);
      if (galat) {
        logger.error("gagal menutup server", { pesan: galat.message });
        process.exit(1);
      }
      logger.info("server berhenti dengan bersih", { sinyal });
      process.exit(0);
    });
  });
};

process.on("SIGTERM", () => tutupServer("SIGTERM"));
process.on("SIGINT", () => tutupServer("SIGINT"));

process.on("unhandledRejection", (reason) => {
  logger.error("unhandledRejection terdeteksi", {
    reason: reason instanceof Error ? reason.message : String(reason),
  });
});

process.on("uncaughtException", (err) => {
  logger.error("uncaughtException terdeteksi", {
    errorName: err.name,
    errorMessage: err.message,
  });
  void prisma.$disconnect().finally(() => process.exit(1));
});

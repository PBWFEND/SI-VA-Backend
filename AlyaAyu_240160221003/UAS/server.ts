import { app } from "./app.ts";
import { prisma } from "./client.ts";
import { ambilKonfigurasi, KonfigurasiError, samarkanDatabaseUrl } from "./src/config/env.ts";
import { logger } from "./src/logger/logger.ts";

export const BATAS_TUTUP_MS = 10_000;

let konfig;
try {
  konfig = ambilKonfigurasi();
} catch (error) {
  const masalah =
    error instanceof KonfigurasiError
      ? error.masalah
      : [error instanceof Error ? error.message : "Konfigurasi tidak valid"];
  logger.error("startup gagal karena konfigurasi environment tidak valid", { masalah });
  process.exit(1);
}

const server = app.listen(konfig.port, () => {
  logger.info("server berjalan", {
    port: konfig.port,
    lingkungan: konfig.nodeEnv,
    versi: konfig.appVersion,
    tingkatLog: konfig.logLevel,
    database: samarkanDatabaseUrl(konfig.databaseUrl),
  });
});

let sedangMenutup = false;

const tutupDenganAman = (sinyal: string) => {
  if (sedangMenutup) return;
  sedangMenutup = true;

  logger.info("sinyal penghentian diterima", { sinyal, batasMs: BATAS_TUTUP_MS });

  const batasWaktu = setTimeout(() => {
    logger.error("penghentian melebihi batas waktu, proses dihentikan paksa", { sinyal });
    process.exit(1);
  }, BATAS_TUTUP_MS);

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

export default server;

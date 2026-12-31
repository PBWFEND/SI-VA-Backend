import "dotenv/config";
import { buatApp } from "./app.ts";
import { ambilKonfigurasi, samarkanDatabaseUrl } from "./src/config/env.ts";
import { disconnectPrisma } from "./src/db.ts";
import { logger } from "./src/logger/logger.ts";

const BATAS_TUTUP_MS = 10_000;

let config;
try {
  config = ambilKonfigurasi();
} catch (error) {
  process.stderr.write(
    `${JSON.stringify({
      waktu: new Date().toISOString(),
      tingkat: "error",
      pesan: error instanceof Error ? error.message : String(error),
    })}\n`,
  );
  process.exit(1);
}

const app = buatApp(Date.now());
const server = app.listen(config.port, config.host, () => {
  logger.info("server berjalan", {
    host: config.host,
    port: config.port,
    environment: config.nodeEnv,
    version: config.appVersion,
    databaseUrl: samarkanDatabaseUrl(config.databaseUrl),
  });
});

let sedangMenutup = false;

const tutupDenganAman = (sinyal: string, exitCode = 0): void => {
  if (sedangMenutup) return;
  sedangMenutup = true;

  logger.info("sinyal penghentian diterima", { sinyal });

  const batasWaktu = setTimeout(() => {
    logger.error("penghentian melebihi batas waktu, proses dihentikan paksa", { sinyal });
    process.exit(1);
  }, BATAS_TUTUP_MS);
  batasWaktu.unref();

  server.close(() => {
    void disconnectPrisma().finally(() => {
      clearTimeout(batasWaktu);
      logger.info("server berhenti dengan bersih", { sinyal });
      process.exit(exitCode);
    });
  });
  server.closeIdleConnections();
};

process.on("SIGTERM", () => tutupDenganAman("SIGTERM", 0));
process.on("SIGINT", () => tutupDenganAman("SIGINT", 0));

process.on("unhandledRejection", (reason) => {
  logger.error("unhandledRejection terdeteksi", {
    reason: reason instanceof Error ? reason.message : String(reason),
  });
});

process.on("uncaughtException", (error) => {
  logger.error("uncaughtException terdeteksi", {
    errorName: error.name,
    errorMessage: error.message,
  });
  tutupDenganAman("uncaughtException", 1);
});

export default server;

import { app } from "./app.ts";
import { prisma } from "./src/config/client.ts";
import {
  ambilKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
} from "./src/config/env.ts";
import { createProcessLifecycleHandlers } from "./src/config/shutdown.ts";
import { logger } from "./src/logger/logger.ts";

let konfigurasi;
try {
  konfigurasi = ambilKonfigurasi();
} catch (error) {
  if (error instanceof KonfigurasiError) {
    process.stderr.write(
      `${JSON.stringify({
        timestamp: new Date().toISOString(),
        level: "error",
        message: "Aplikasi gagal dijalankan karena konfigurasi environment tidak valid",
        context: { masalah: error.masalah },
      })}\n`
    );
    process.exit(1);
  }
  throw error;
}

const server = app.listen(konfigurasi.PORT, () => {
  logger.info(`API Absensi berjalan di http://localhost:${konfigurasi.PORT}`, {
    context: {
      port: konfigurasi.PORT,
      environment: konfigurasi.NODE_ENV,
      version: konfigurasi.APP_VERSION,
      logLevel: konfigurasi.LOG_LEVEL,
      databaseUrl: samarkanDatabaseUrl(konfigurasi.DATABASE_URL),
    },
  });
});

const lifecycle = createProcessLifecycleHandlers({
  server,
  disconnectDb: () => prisma.$disconnect(),
  logger,
  timeoutMs: konfigurasi.SHUTDOWN_TIMEOUT_MS,
});

process.on("SIGINT", () => {
  void lifecycle.shutdown("SIGINT", 0);
});

process.on("SIGTERM", () => {
  void lifecycle.shutdown("SIGTERM", 0);
});

process.on("unhandledRejection", (reason) => {
  lifecycle.handleUnhandledRejection(reason);
});

process.on("uncaughtException", (error) => {
  lifecycle.handleUncaughtException(error);
});

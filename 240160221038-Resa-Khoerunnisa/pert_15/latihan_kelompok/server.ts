
import { app, prisma } from "./app.ts";
import { konfigurasi } from "./src/config/env.ts";
import { logger } from "./src/logger/logger.ts";

const server = app.listen(konfigurasi.port, () => {
  logger.info("Server berhasil dijalankan", {
    port: konfigurasi.port,
    lingkungan: konfigurasi.nodeEnv
  });
});

let sedangShutdown = false;

const shutdown = (signal: string) => {
  if (sedangShutdown) return;

  sedangShutdown = true;

  logger.info("Server menerima sinyal penghentian", {
    signal
  });

  const timeout = setTimeout(() => {
    logger.error("Graceful shutdown melewati batas waktu");
    process.exit(1);
  }, 10_000);

  server.close(async (error) => {
    clearTimeout(timeout);

    if (error) {
      logger.error("Terjadi kesalahan saat menghentikan server", {
        error: error.message
      });
      process.exit(1);
    }

    await prisma.$disconnect();

    logger.info("Graceful shutdown berhasil", {
      database: "disconnected"
    });

    process.exit(0);
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

import "dotenv/config";
import { loadConfig } from "./src/config/env.ts";
import { prisma } from "./src/config/client.ts";
import { logger } from "./src/logger/logger.ts";
import { createApp } from "./app.ts";

const config = loadConfig();
const app = createApp({ corsOrigins: config.corsOrigins });

const server = app.listen(config.port, () => {
  logger.info("Server berjalan", {
    port: config.port,
    nodeEnv: config.nodeEnv,
  });
});

let shuttingDown = false;

const shutdown = (signal: string) => {
  if (shuttingDown) return;
  shuttingDown = true;

  logger.info("Memulai graceful shutdown", { signal, timeoutMs: config.shutdownTimeoutMs });

  const forceTimer = setTimeout(() => {
    logger.error("Shutdown melewati batas waktu, menghentikan proses", { signal });
    process.exit(1);
  }, config.shutdownTimeoutMs);
  forceTimer.unref();

  server.close(async (closeErr) => {
    if (closeErr) {
      logger.error("Gagal menutup HTTP server", { error: closeErr.message });
    }
    try {
      await prisma.$disconnect();
      logger.info("Koneksi database ditutup, shutdown selesai", { signal });
      process.exit(closeErr ? 1 : 0);
    } catch (dbErr) {
      logger.error("Gagal memutus koneksi database", {
        error: dbErr instanceof Error ? dbErr.message : "Unknown error",
      });
      process.exit(1);
    }
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

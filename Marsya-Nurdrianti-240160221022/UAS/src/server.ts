import { getConfig } from "./config/env.ts";
import { prisma } from "./config/prisma.ts";
import { logger } from "./logger/logger.ts";
import { createApp } from "./app.ts";

const config = getConfig();
const app = createApp();

const server = app.listen(config.port, () => {
  logger.info("server.started", {
    port: config.port,
    nodeEnv: config.nodeEnv,
    logLevel: config.logLevel,
    shutdownTimeoutMs: config.shutdownTimeoutMs,
  });
});

let shuttingDown = false;

async function gracefulShutdown(signal: string): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.warn("server.shutdown.started", {
    signal,
    shutdownTimeoutMs: config.shutdownTimeoutMs,
  });

  const forceTimer = setTimeout(() => {
    logger.error("server.shutdown.timeout", {
      shutdownTimeoutMs: config.shutdownTimeoutMs,
    });
    process.exit(1);
  }, config.shutdownTimeoutMs);
  forceTimer.unref();

  server.close(async (error?: Error) => {
    try {
      if (error) throw error;
      await prisma.$disconnect();
      clearTimeout(forceTimer);
      logger.info("server.shutdown.completed", { signal });
      process.exit(0);
    } catch (err) {
      logger.error("server.shutdown.failed", {
        message: err instanceof Error ? err.message : "unknown",
      });
      process.exit(1);
    }
  });
}

process.on("SIGINT", () => void gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => void gracefulShutdown("SIGTERM"));
process.on("uncaughtException", (error) => {
  logger.error("process.uncaught_exception", {
    name: error.name,
    message: error.message,
  });
  void gracefulShutdown("uncaughtException");
});
process.on("unhandledRejection", (reason) => {
  logger.error("process.unhandled_rejection", {
    reason: reason instanceof Error ? reason.message : String(reason),
  });
  void gracefulShutdown("unhandledRejection");
});

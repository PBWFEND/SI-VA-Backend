import { bacaKonfigurasi } from "./config.ts";
import { app } from "./app.ts";
import { prisma } from "./client.ts";
import { log } from "./logger.ts";

const config = bacaKonfigurasi();

const server = app.listen(config.port, () =>
  log("info", "server.started", {
    port: config.port,
    nodeEnv: config.nodeEnv,
    shutdownTimeoutMs: config.shutdownTimeoutMs,
    corsOrigins: config.corsOrigins,
  })
);

let shuttingDown = false;

async function gracefulShutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;

  log("warn", "server.shutdown.started", {
    signal,
    shutdownTimeoutMs: config.shutdownTimeoutMs,
  });

  const forceTimer = setTimeout(() => {
    log("error", "server.shutdown.timeout", {
      shutdownTimeoutMs: config.shutdownTimeoutMs,
      reason: "Request aktif belum selesai dalam batas waktu penutupan",
    });
    process.exit(1);
  }, config.shutdownTimeoutMs);
  forceTimer.unref();

  server.close(async (error?: Error) => {
    try {
      if (error) throw error;
      await prisma.$disconnect();
      clearTimeout(forceTimer);
      log("info", "server.shutdown.completed", { signal });
      process.exit(0);
    } catch (err) {
      log("error", "server.shutdown.failed", {
        message: err instanceof Error ? err.message : "unknown",
      });
      process.exit(1);
    }
  });
}

process.on("SIGINT", () => void gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => void gracefulShutdown("SIGTERM"));
process.on("uncaughtException", (error) => {
  log("error", "process.uncaught_exception", { name: error.name, message: error.message });
  void gracefulShutdown("uncaughtException");
});
process.on("unhandledRejection", (reason) => {
  log("error", "process.unhandled_rejection", {
    reason: reason instanceof Error ? reason.message : String(reason),
  });
  void gracefulShutdown("unhandledRejection");
});

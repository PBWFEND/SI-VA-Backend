import app from "./app.ts";
import { prisma } from "./config/client.ts";
import { env } from "./config/env.ts";
import { createProcessLifecycleHandlers } from "./config/shutdown.ts";
import { logger } from "./logger/logger.ts";

const server = app.listen(env.PORT, () => {
  logger.info(`API Absensi berjalan di http://localhost:${env.PORT}`, {
    context: {
      port: env.PORT,
      environment: env.NODE_ENV,
      logLevel: env.LOG_LEVEL,
    },
  });
});

const lifecycle = createProcessLifecycleHandlers({
  server,
  disconnectDb: () => prisma.$disconnect(),
  logger,
  timeoutMs: env.SHUTDOWN_TIMEOUT_MS,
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

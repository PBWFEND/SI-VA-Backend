import "dotenv/config";
import { ambilKonfigurasi } from "./src/config/env.ts";
import { logger } from "./src/logger/logger.ts";
import { prisma } from "./client.ts";
import { app } from "./app.ts";

const cfg = ambilKonfigurasi();
const server = app.listen(cfg.port, () => {
  logger.info("server dimulai", { port: cfg.port });
});

const tutup = (sinyal: string) => {
  const timer = setTimeout(() => process.exit(1), 10_000);
  timer.unref();
  server.close(() => {
    void prisma.$disconnect().finally(() => {
      clearTimeout(timer);
      logger.info("server berhenti", { sinyal });
      process.exit(0);
    });
  });
};

process.on("SIGTERM", () => tutup("SIGTERM"));
process.on("SIGINT", () => tutup("SIGINT"));

import { app } from "./app.ts";
import { bacaKonfigurasi } from "./src/config/env.ts";
import { createLogger } from "./src/logger/logger.ts";

const env = bacaKonfigurasi();
const logger = createLogger(env.logLevel);

const server = app.listen(env.port, () => {
  logger.info("Server P12 aktif", { port: env.port });
});

const shutdown = (signal: string) => {
  logger.warn("Menerima sinyal shutdown", { signal });
  server.close(() => {
    logger.info("Server berhenti dengan bersih");
    process.exit(0);
  });
  setTimeout(() => {
    logger.error("Shutdown timeout tercapai");
    process.exit(1);
  }, env.shutdownTimeoutMs).unref();
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

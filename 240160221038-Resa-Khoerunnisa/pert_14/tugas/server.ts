import { app, prisma } from "./app.ts";
import { konfigurasi } from "./src/config/env.ts";
import { logger } from "./src/logger/logger.ts";

const shutdown = async () => {
  logger.info("Server sedang dihentikan");

  await prisma.$disconnect();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

app.listen(konfigurasi.port, () => {
  logger.info("Server berhasil dijalankan", {
    port: konfigurasi.port,
    lingkungan: konfigurasi.nodeEnv
  });
});
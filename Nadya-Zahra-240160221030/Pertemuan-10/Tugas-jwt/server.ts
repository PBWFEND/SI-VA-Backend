import "dotenv/config";
import { buatApp } from "./app.ts";
import { ambilKonfigurasi } from "./src/config/env.ts";
import { disconnectPrisma } from "./src/db.ts";

let config;
try {
  config = ambilKonfigurasi();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}

const app = buatApp();
const server = app.listen(config.port, config.host, () => {
  console.log(`Pertemuan 10 JWT & RBAC API berjalan di http://${config.host}:${config.port}`);
});

const shutdown = (): void => {
  server.close(() => {
    void disconnectPrisma().finally(() => process.exit(0));
  });
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

export default server;

import "dotenv/config";
import app from "./app.ts";
import { disconnectPrisma } from "./client.ts";

const port = Number(process.env.PORT ?? 3009);
const host = process.env.HOST?.trim() || "127.0.0.1";

const server = app.listen(port, host, () => {
  console.log(`Pertemuan 9 Auth & CRUD API berjalan di http://${host}:${port}`);
});

const shutdown = () => {
  server.close(() => {
    void disconnectPrisma().finally(() => process.exit(0));
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

import "dotenv/config";
import app from "./app.ts";
import { prisma } from "./client.ts";
import { validasiKonfigurasiJwt } from "./src/service/token.service.ts";

validasiKonfigurasiJwt();

const port = Number(process.env.PORT ?? 3010);

const server = app.listen(port, () => {
  console.log(`REST API Perpustakaan (P10 JWT & Authorization) berjalan di http://localhost:${port}`);
});

const shutdown = async () => {
  console.log("\nMenutup server dan koneksi database...");
  server.close(async () => {
    await prisma.$disconnect();
    console.log("Koneksi database berhasil diputus.");
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

export default server;

import "dotenv/config";
import { app } from "./app.ts";
import { prisma } from "./client.ts";

const port = Number(process.env.PORT ?? 3011);

const server = app.listen(port, () => {
  console.log(`REST API Sistem Absensi (P11 Security) aktif di http://localhost:${port} — Nabilla Natasya Putri (240160221029)`);
});

let isShuttingDown = false;

const gracefulShutdown = async (signal: string) => {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;

  console.log(`\nMenerima sinyal ${signal}. Menutup server dan koneksi database...`);

  server.close(async (err) => {
    if (err) {
      console.error("Terjadi kesalahan saat menutup server HTTP:", err);
      process.exit(1);
    }

    try {
      await prisma.$disconnect();
      console.log("Koneksi Prisma berhasil diputus. Server berhenti dengan bersih.");
      process.exit(0);
    } catch (dbErr) {
      console.error("Terjadi kesalahan saat memutus koneksi Prisma:", dbErr);
      process.exit(1);
    }
  });

  setTimeout(() => {
    console.error("Shutdown melebihi batas waktu (timeout). Menghentikan paksa...");
    process.exit(1);
  }, 10000).unref();
};

process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));

export default server;


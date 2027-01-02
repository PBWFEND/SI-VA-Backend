
import app from "./app.ts";
import { prisma } from "./client.ts";
import { ambilKonfigurasi } from "./src/config/env.ts";

const config = ambilKonfigurasi();

const server = app.listen(config.PORT, () => {
  process.stdout.write(
    `${JSON.stringify({
      pesan: "Server berjalan",
      nama: config.APP_NAME,
      port: config.PORT,
      lingkungan: config.NODE_ENV,
      versi: config.APP_VERSION,
    })}\n`,
  );
});

let sedangMenutup = false;

const tutupServer = (signal: string): void => {
  if (sedangMenutup) return;

  sedangMenutup = true;

  process.stdout.write(
    `Menerima ${signal}, server sedang ditutup\n`,
  );

  const timer = setTimeout(() => {
    process.stderr.write(
      `Batas waktu penutupan ${config.BATAS_TUTUP_MS} ms tercapai. Server dihentikan paksa.\n`,
    );

    process.exit(1);
  }, config.BATAS_TUTUP_MS);

  server.close(async (error) => {
    if (error) {
      clearTimeout(timer);
      process.stderr.write(
        `Gagal menutup server: ${error.message}\n`,
      );
      process.exit(1);
    }

    try {
      await prisma.$disconnect();

      clearTimeout(timer);

      process.stdout.write(
        "Server dan koneksi database berhasil ditutup.\n",
      );

      process.exit(0);
    } catch (error) {
      clearTimeout(timer);

      process.stderr.write(
        `Gagal menutup koneksi database: ${
          error instanceof Error ? error.message : "Kesalahan tidak diketahui"
        }\n`,
      );

      process.exit(1);
    }
  });
};

process.on("SIGTERM", () => tutupServer("SIGTERM"));
process.on("SIGINT", () => tutupServer("SIGINT"));

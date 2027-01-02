import app from "./app.ts";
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

  server.close(() => {
    clearTimeout(timer);

    process.stdout.write(
      "Server berhasil ditutup. Semua request selesai diproses.\n",
    );

    process.exit(0);
  });
};

process.on("SIGTERM", () => tutupServer("SIGTERM"));
process.on("SIGINT", () => tutupServer("SIGINT"));
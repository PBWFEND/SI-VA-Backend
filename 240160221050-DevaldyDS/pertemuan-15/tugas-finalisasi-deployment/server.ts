import { app } from "./app.js";
import { ambilKonfigurasi, samarkanDatabaseUrl } from "./src/config/env.js";

const BATAS_TUTUP_MS = 10_000;
const config = ambilKonfigurasi();

const server = app.listen(config.port, () => {
  process.stdout.write(
    `${JSON.stringify({
      waktu: new Date().toISOString(),
      tingkat: "info",
      pesan: "Server berjalan",
      lingkungan: config.lingkungan,
      port: config.port,
      versi: config.versi,
      databaseUrl: samarkanDatabaseUrl(config.databaseUrl),
    })}\n`,
  );
});

let sedangMenutup = false;

const tutupServer = (sinyal: NodeJS.Signals): void => {
  if (sedangMenutup) return;
  sedangMenutup = true;

  process.stdout.write(
    `${JSON.stringify({
      waktu: new Date().toISOString(),
      tingkat: "info",
      pesan: "Memulai graceful shutdown",
      sinyal,
      batasMs: BATAS_TUTUP_MS,
    })}\n`,
  );

  const paksa = setTimeout(() => {
    process.stderr.write(
      `${JSON.stringify({
        waktu: new Date().toISOString(),
        tingkat: "error",
        pesan: "Batas waktu graceful shutdown terlewati, keluar paksa",
        sinyal,
      })}\n`,
    );
    process.exit(1);
  }, BATAS_TUTUP_MS);
  paksa.unref();

  server.close((galat) => {
    clearTimeout(paksa);
    if (galat) {
      process.stderr.write(
        `${JSON.stringify({
          waktu: new Date().toISOString(),
          tingkat: "error",
          pesan: "Gagal menutup server dengan bersih",
          error: galat.message,
        })}\n`,
      );
      process.exit(1);
    }
    process.stdout.write(
      `${JSON.stringify({
        waktu: new Date().toISOString(),
        tingkat: "info",
        pesan: "Server ditutup bersih",
        sinyal,
      })}\n`,
    );
    process.exit(0);
  });
};

process.on("SIGTERM", tutupServer);
process.on("SIGINT", tutupServer);

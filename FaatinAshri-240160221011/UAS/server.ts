/**
 * Entry point server.
 * Membaca konfigurasi, memastikan DB siap, lalu menjalankan HTTP server.
 */

import "dotenv/config";
import type { Server } from "node:http";
import { app } from "./app.ts";
import { ambilKonfigurasi, KonfigurasiError } from "./src/config/env.ts";
import { ambilDb, tutupDb } from "./src/service/db.ts";

const bacaKonfigurasiAwal = () => {
  try {
    return ambilKonfigurasi();
  } catch (err) {
    if (err instanceof KonfigurasiError) {
      process.stderr.write(
        `${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "error", pesan: "konfigurasi tidak valid", masalah: err.masalah })}\n`,
      );
      process.exit(1);
    }
    throw err;
  }
};

const konfigurasi = bacaKonfigurasiAwal();

// Inisialisasi DB lebih awal agar error skema/akses file langsung terlihat.
ambilDb();

const server: Server = app.listen(konfigurasi.port, () => {
  process.stdout.write(
    `${JSON.stringify({
      waktu: new Date().toISOString(),
      tingkat: "info",
      pesan: "server berjalan",
      app: konfigurasi.appName,
      port: konfigurasi.port,
      lingkungan: konfigurasi.lingkungan,
      versi: konfigurasi.versi,
    })}\n`,
  );
});

const tutupServer = (sinyal: string): void => {
  process.stdout.write(
    `${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "info", pesan: "sinyal diterima", sinyal })}\n`,
  );
  const paksa = setTimeout(() => {
    process.stderr.write(
      `${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "error", pesan: "penutupan melewati batas" })}\n`,
    );
    process.exit(1);
  }, 10_000);
  paksa.unref();

  server.close((err) => {
    clearTimeout(paksa);
    tutupDb();
    if (err) {
      process.stderr.write(
        `${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "error", pesan: "gagal menutup server", detail: err.message })}\n`,
      );
      process.exit(1);
    }
    process.stdout.write(
      `${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "info", pesan: "server berhenti" })}\n`,
    );
    process.exit(0);
  });
};

process.on("SIGTERM", () => tutupServer("SIGTERM"));
process.on("SIGINT", () => tutupServer("SIGINT"));

/**
 * Pertemuan 15 — Proses server dengan penghentian yang terkendali.
 * Tujuan: membaca konfigurasi tervalidasi, membuka port, lalu menutup koneksi
 *         secara bertahap ketika platform mengirim sinyal penghentian.
 * Cara menjalankan: npm run start:dev saat pengembangan, npm start setelah build.
 * Contoh pengujian: kirim SIGTERM ke proses, server berhenti tanpa memutus request
 *                   yang sedang diproses.
 */

import type { Server } from "node:http";
import { app } from "./app.ts";
import { ambilKonfigurasi, KonfigurasiError, type Konfigurasi } from "./src/config/env.ts";

// Batas ini mencegah proses menggantung selamanya ketika ada koneksi yang tidak
// selesai. Platform deployment umumnya memberi tenggang 30 detik sebelum SIGKILL,
// sehingga 10 detik menyisakan waktu untuk log penutupan.
const BATAS_TUTUP_MS = 10_000;

/**
 * Konfigurasi dibaca sebelum port dibuka. Kegagalan di sini sengaja menghentikan
 * proses: server yang berjalan dengan nilai bawaan yang salah lebih sulit
 * dilacak daripada proses yang gagal saat start.
 */
const bacaKonfigurasiAwal = (): Konfigurasi => {
  try {
    return ambilKonfigurasi();
  } catch (galat) {
    if (galat instanceof KonfigurasiError) {
      process.stderr.write(
        `${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "error", pesan: "konfigurasi tidak valid", masalah: galat.masalah })}\n`,
      );
      process.exit(1);
    }
    throw galat;
  }
};

const konfigurasi = bacaKonfigurasiAwal();

/**
 * Port dibuka hanya setelah konfigurasi lolos validasi. Callback mencatat
 * informasi runtime yang diperlukan untuk menelusuri instance pada production.
 */
const server: Server = app.listen(konfigurasi.port, () => {
  const baris = {
    waktu: new Date().toISOString(),
    tingkat: "info",
    pesan: "server berjalan",
    port: konfigurasi.port,
    lingkungan: konfigurasi.lingkungan,
    versi: konfigurasi.versi,
  };
  process.stdout.write(`${JSON.stringify(baris)}\n`);
});

/**
 * Penghentian dilakukan dalam dua tahap: berhenti menerima koneksi baru, lalu
 * menunggu request yang sedang berjalan selesai. Bila melewati batas, proses
 * dihentikan paksa agar orchestrator tidak menunggu tanpa kepastian.
 */
const tutupServer = (sinyal: NodeJS.Signals): void => {
  process.stdout.write(
    `${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "info", pesan: "sinyal diterima", sinyal })}\n`,
  );

  const paksa = setTimeout(() => {
    process.stderr.write(
      `${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "error", pesan: "penutupan melewati batas" })}\n`,
    );
    process.exit(1);
  }, BATAS_TUTUP_MS);

  // Timer tidak perlu menahan event loop jika seluruh koneksi sudah selesai.
  paksa.unref();

  server.close((galat) => {
    clearTimeout(paksa);
    if (galat !== undefined && galat !== null) {
      process.stderr.write(
        `${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "error", pesan: "gagal menutup server", detail: galat.message })}\n`,
      );
      process.exit(1);
    }
    process.stdout.write(
      `${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "info", pesan: "server berhenti" })}\n`,
    );
    process.exit(0);
  });
};

// SIGTERM dikirim platform saat instance diganti; SIGINT muncul saat proses
// dihentikan dari terminal. Keduanya memakai jalur penutupan yang sama.
process.on("SIGTERM", tutupServer);
process.on("SIGINT", tutupServer);

/**
 * Kegagalan yang lolos dari seluruh handler menandakan keadaan proses tidak
 * dapat dipercaya. Log ditulis lebih dulu, lalu proses dihentikan agar platform
 * menjalankan instance baru alih-alih mempertahankan proses yang rusak.
 */
process.on("uncaughtException", (galat) => {
  process.stderr.write(
    `${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "error", pesan: "uncaughtException", detail: galat.message })}\n`,
  );
  process.exit(1);
});

/**
 * Promise rejection yang tidak ditangani membuat state proses tidak dapat
 * dipastikan. Log dicatat dan proses dihentikan agar platform dapat membuat
 * instance pengganti yang bersih.
 */
process.on("unhandledRejection", (alasan) => {
  const detail = alasan instanceof Error ? alasan.message : "nilai bukan Error";
  process.stderr.write(
    `${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "error", pesan: "unhandledRejection", detail })}\n`,
  );
  process.exit(1);
});

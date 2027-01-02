
/**
 * Pertemuan 15 - Pemeriksaan sebelum deployment.
 */

import { existsSync } from "node:fs";
import path from "node:path";
import {
  bacaKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
} from "../src/config/env.ts";

const masalah: string[] = [];

if (Number(process.versions.node.split(".")[0]) < 22) {
  masalah.push("Node.js minimal versi 22 diperlukan");
}

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

let konfigurasi;

try {
  konfigurasi = bacaKonfigurasi();
} catch (error) {
  if (error instanceof KonfigurasiError) {
    masalah.push(...error.daftarKesalahan);
  } else {
    masalah.push("Konfigurasi tidak dapat dibaca");
  }
}

if (process.env.NODE_ENV === "production") {
  const fileServer = path.resolve("dist/server.js");

  if (!existsSync(fileServer)) {
    masalah.push(
      "File dist/server.js belum tersedia. Jalankan npm run build.",
    );
  }
}

const hasil = {
  status: masalah.length === 0 ? "lulus" : "gagal",
  masalah,
  konfigurasi: konfigurasi
    ? {
        NODE_ENV: konfigurasi.NODE_ENV,
        PORT: konfigurasi.PORT,
        LOG_LEVEL: konfigurasi.LOG_LEVEL,
        APP_NAME: konfigurasi.APP_NAME,
        APP_VERSION: konfigurasi.APP_VERSION,
        DATABASE_URL: samarkanDatabaseUrl(
          konfigurasi.DATABASE_URL,
        ),
        BATAS_TUTUP_MS: konfigurasi.BATAS_TUTUP_MS,
        CORS_ORIGIN: konfigurasi.CORS_ORIGIN,
      }
    : null,
};

process.stdout.write(`${JSON.stringify(hasil, null, 2)}\n`);

if (masalah.length > 0) {
  process.exitCode = 1;
}

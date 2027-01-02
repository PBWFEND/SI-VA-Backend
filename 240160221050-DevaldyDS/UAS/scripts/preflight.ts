import "dotenv/config";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  bacaKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
} from "../src/config/validasi.js";

const buildSiap = existsSync(resolve(process.cwd(), "dist", "server.js"));
const prismaClientSiap = existsSync(
  resolve(process.cwd(), "node_modules", ".prisma", "client", "index.js"),
);
const envLokal = existsSync(resolve(process.cwd(), ".env"));
const majorNode = Number(process.versions.node.split(".")[0] ?? "0");

const masalahTambahan: string[] = [];
const peringatan: string[] = [];

if (majorNode < 20) {
  masalahTambahan.push(`Versi Node.js ${process.versions.node} terlalu lama (minimal v20)`);
}

if (!prismaClientSiap) {
  masalahTambahan.push("Prisma Client belum digenerate. Jalankan npx prisma generate terlebih dahulu.");
}

try {
  const cfg = bacaKonfigurasi(process.env);
  if (!buildSiap) {
    if (cfg.nodeEnv === "production") {
      masalahTambahan.push("dist/server.js belum tersedia. Jalankan npm run build terlebih dahulu.");
    } else {
      peringatan.push("dist/server.js belum dibangun (jalankan npm run build sebelum npm start).");
    }
  }

  const laporan = {
    node: process.versions.node,
    envLokal,
    lingkungan: cfg.nodeEnv,
    namaAplikasi: cfg.namaAplikasi,
    versi: cfg.versi,
    port: cfg.port,
    logLevel: cfg.logLevel,
    corsOrigins: cfg.corsOrigins,
    databaseUrl: samarkanDatabaseUrl(cfg.databaseUrl),
    jwtSecretValid: true,
    buildSiap,
    prismaClientSiap,
    peringatan,
    masalah: masalahTambahan,
  };

  process.stdout.write(`${JSON.stringify(laporan, null, 2)}\n`);
  process.exit(masalahTambahan.length > 0 ? 1 : 0);
} catch (err) {
  const masalah =
    err instanceof KonfigurasiError
      ? [...err.masalah, ...masalahTambahan]
      : ["Gagal memuat konfigurasi", ...masalahTambahan];

  const laporan = {
    node: process.versions.node,
    envLokal,
    lingkungan: "(tidak valid)",
    buildSiap,
    prismaClientSiap,
    peringatan,
    masalah,
  };

  process.stdout.write(`${JSON.stringify(laporan, null, 2)}\n`);
  process.exit(1);
}

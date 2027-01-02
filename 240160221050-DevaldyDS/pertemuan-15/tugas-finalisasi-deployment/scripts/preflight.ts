import { existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  bacaKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
} from "../src/config/env.js";

const buildPath = resolve(process.cwd(), "dist", "server.js");
const buildSiap = existsSync(buildPath);
const envLokal = existsSync(resolve(process.cwd(), ".env"));

const majorNode = Number(process.versions.node.split(".")[0] ?? "0");
const masalahTambahan: string[] = [];
if (majorNode < 20) {
  masalahTambahan.push(`Versi Node.js ${process.versions.node} terlalu lama (minimal v20)`);
}

let laporan: Record<string, unknown>;
let exitCode = 0;

try {
  const cfg = bacaKonfigurasi(process.env);
  if (cfg.lingkungan === "production" && !buildSiap) {
    masalahTambahan.push("dist/server.js belum tersedia. Jalankan npm run build terlebih dahulu.");
  }

  laporan = {
    node: process.versions.node,
    envLokal,
    lingkungan: cfg.lingkungan,
    port: cfg.port,
    versi: cfg.versi,
    logLevel: cfg.logLevel,
    corsOrigin: cfg.corsOrigin,
    databaseUrl: samarkanDatabaseUrl(cfg.databaseUrl),
    buildSiap,
    masalah: masalahTambahan,
  };

  if (masalahTambahan.length > 0) exitCode = 1;
} catch (err) {
  const masalah =
    err instanceof KonfigurasiError
      ? [...err.masalah, ...masalahTambahan]
      : ["Gagal memuat konfigurasi", ...masalahTambahan];

  laporan = {
    node: process.versions.node,
    envLokal,
    lingkungan: "(tidak valid)",
    buildSiap,
    masalah,
  };
  exitCode = 1;
}

process.stdout.write(`${JSON.stringify(laporan, null, 2)}\n`);
process.exit(exitCode);

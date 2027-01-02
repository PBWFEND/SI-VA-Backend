import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { bacaKonfigurasi, KonfigurasiError, samarkanDatabaseUrl } from "../src/config/env.js";

const buildSiap = existsSync(resolve(process.cwd(), "dist", "server.js"));
const envLokal = existsSync(resolve(process.cwd(), ".env"));
const masalahTambahan: string[] = [];

try {
  const cfg = bacaKonfigurasi(process.env);
  if (cfg.lingkungan === "production" && !buildSiap) {
    masalahTambahan.push("dist/server.js belum tersedia. Jalankan npm run build terlebih dahulu.");
  }
  const laporan = {
    node: process.versions.node,
    envLokal,
    lingkungan: cfg.lingkungan,
    port: cfg.port,
    corsOrigin: cfg.corsOrigin,
    databaseUrl: samarkanDatabaseUrl(cfg.databaseUrl),
    buildSiap,
    masalah: masalahTambahan,
  };
  process.stdout.write(`${JSON.stringify(laporan, null, 2)}\n`);
  process.exit(masalahTambahan.length > 0 ? 1 : 0);
} catch (err) {
  const masalah = err instanceof KonfigurasiError ? [...err.masalah] : ["Konfigurasi gagal"];
  process.stdout.write(`${JSON.stringify({ node: process.versions.node, envLokal, lingkungan: "(tidak valid)", buildSiap, masalah }, null, 2)}\n`);
  process.exit(1);
}

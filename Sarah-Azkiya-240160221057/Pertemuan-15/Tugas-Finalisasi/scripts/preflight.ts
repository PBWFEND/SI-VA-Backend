import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import {
  bacaKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
} from "../src/config/env.ts";

const envLokal = fs.existsSync(path.resolve(process.cwd(), ".env"));
const buildPath = path.resolve(process.cwd(), "dist/server.js");
const buildSiap = fs.existsSync(buildPath);
const nodeVersion = process.versions.node;
const nodeMajor = Number(nodeVersion.split(".")[0]);

const masalah: string[] = [];
if (nodeMajor < 22) {
  masalah.push(`Node.js minimal versi 22.x diperlukan (terpasang ${nodeVersion})`);
}

let lingkungan = "(tidak valid)";
let port = 0;
let versi = "-";
let logLevel = "-";
let databaseUrl = "(belum diisi)";

try {
  const cfg = bacaKonfigurasi(process.env);
  lingkungan = cfg.lingkungan;
  port = cfg.port;
  versi = cfg.versi;
  logLevel = cfg.logLevel;
  databaseUrl = samarkanDatabaseUrl(cfg.databaseUrl);

  if (cfg.lingkungan === "production" && !buildSiap) {
    masalah.push("Hasil build dist/server.js belum tersedia (jalankan npm run build)");
  }
} catch (error) {
  if (error instanceof KonfigurasiError) {
    masalah.push(...error.masalah);
  } else {
    masalah.push(error instanceof Error ? error.message : String(error));
  }
}

const laporan = {
  node: nodeVersion,
  envLokal,
  lingkungan,
  port,
  versi,
  logLevel,
  databaseUrl,
  buildSiap,
  masalah,
};

console.log(JSON.stringify(laporan, null, 2));
if (masalah.length > 0) {
  process.exit(1);
}

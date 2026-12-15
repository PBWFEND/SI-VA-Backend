import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import {
  bacaKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
} from "../src/config/env.ts";

const buildSiap = fs.existsSync(path.resolve(process.cwd(), "dist/server.js"));
const nodeVersion = process.versions.node;
const masalah: string[] = [];

let lingkungan = "(tidak valid)";
let port = 0;
let databaseUrl = "(belum diisi)";

try {
  const cfg = bacaKonfigurasi(process.env);
  lingkungan = cfg.lingkungan;
  port = cfg.port;
  databaseUrl = samarkanDatabaseUrl(cfg.databaseUrl);
  if (cfg.lingkungan === "production" && !buildSiap) {
    masalah.push("Hasil build dist/server.js belum tersedia (jalankan npm run build)");
  }
} catch (err) {
  if (err instanceof KonfigurasiError) masalah.push(...err.masalah);
  else masalah.push(err instanceof Error ? err.message : String(err));
}

console.log(
  JSON.stringify(
    {
      node: nodeVersion,
      lingkungan,
      port,
      databaseUrl,
      buildSiap,
      masalah,
    },
    null,
    2
  )
);

if (masalah.length > 0) process.exit(1);

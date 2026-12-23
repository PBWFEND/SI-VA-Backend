import "dotenv/config";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { KonfigurasiError, bacaKonfigurasi, samarkanDatabaseUrl } from "../src/config/env.ts";

const nodeVersion = process.versions.node;
const [majorRaw, minorRaw] = nodeVersion.split(".");
const major = Number(majorRaw);
const minor = Number(minorRaw);
const nodeOk = major > 22 || (major === 22 && minor >= 12);

const buildPath = resolve(process.cwd(), "dist", "server.js");
const buildSiap = existsSync(buildPath);
const envLokal = existsSync(resolve(process.cwd(), ".env"));

const masalah: string[] = [];
if (!nodeOk) {
  masalah.push(`Versi Node.js minimal 22.12.0, terdeteksi ${nodeVersion}`);
}

let laporanKonfigurasi: Record<string, unknown> = {
  lingkungan: "(tidak valid)",
};

try {
  const cfg = bacaKonfigurasi(process.env);
  laporanKonfigurasi = {
    lingkungan: cfg.nodeEnv,
    host: cfg.host,
    port: cfg.port,
    versi: cfg.appVersion,
    logLevel: cfg.logLevel,
    databaseUrl: samarkanDatabaseUrl(cfg.databaseUrl),
    jwtSecretSet: true,
    corsOrigins: cfg.corsOrigins,
  };
  if (cfg.nodeEnv === "production" && !buildSiap) {
    masalah.push("dist/server.js belum tersedia; jalankan 'npm run build' terlebih dahulu");
  }
} catch (error) {
  if (error instanceof KonfigurasiError) {
    masalah.push(...error.masalah);
  } else {
    masalah.push(error instanceof Error ? error.message : String(error));
  }
}

const hasil = {
  node: nodeVersion,
  nodeOk,
  envLokal,
  ...laporanKonfigurasi,
  buildSiap,
  masalah,
};

process.stdout.write(`${JSON.stringify(hasil, null, 2)}\n`);
process.exit(masalah.length > 0 ? 1 : 0);

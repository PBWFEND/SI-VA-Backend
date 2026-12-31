/**
 * Preflight check sebelum deployment (Pertemuan 15).
 * Memeriksa versi Node.js, validasi environment, penyamaran DATABASE_URL,
 * dan keberadaan dist/server.js pada mode production.
 */

import { existsSync } from "node:fs";
import path from "node:path";
import { bacaKonfigurasi, KonfigurasiError, samarkanDatabaseUrl } from "../src/config/env.ts";

const VERSI_MINIMUM = 22;
const akar = path.resolve(import.meta.dirname, "..");

const muatEnvLokal = (): boolean => {
  const berkas = path.join(akar, ".env");
  if (!existsSync(berkas)) return false;
  process.loadEnvFile(berkas);
  return true;
};

const jalankan = (): number => {
  const envLokal = muatEnvLokal();
  const masalah: string[] = [];
  const versiNode = process.versions.node;
  const mayor = Number.parseInt(versiNode.split(".")[0] ?? "0", 10);
  if (!Number.isInteger(mayor) || mayor < VERSI_MINIMUM) {
    masalah.push(`Node.js minimal versi ${VERSI_MINIMUM} (terpasang ${versiNode})`);
  }

  let cfg;
  try {
    cfg = bacaKonfigurasi(process.env);
  } catch (err) {
    if (err instanceof KonfigurasiError) {
      masalah.push(...err.masalah);
    } else {
      throw err;
    }
  }

  const keluaran = path.join(akar, "dist", "server.js");
  const buildSiap = existsSync(keluaran);
  if (cfg?.lingkungan === "production" && !buildSiap) {
    masalah.push("dist/server.js belum ada; jalankan npm run build sebelum deploy");
  }

  const ringkasan = {
    node: versiNode,
    envLokal,
    lingkungan: cfg?.lingkungan ?? "(tidak valid)",
    port: cfg?.port ?? "-",
    versi: cfg?.versi ?? "-",
    logLevel: cfg?.logLevel ?? "-",
    databaseUrl: cfg === undefined ? "-" : samarkanDatabaseUrl(cfg.databaseUrl),
    corsOrigin: cfg?.corsOrigin ?? [],
    buildSiap,
    masalah,
  };

  process.stdout.write(`${JSON.stringify(ringkasan, null, 2)}\n`);
  if (masalah.length > 0) {
    process.stderr.write(`preflight gagal: ${masalah.length} masalah ditemukan\n`);
    return 1;
  }
  process.stdout.write("preflight lulus: konfigurasi dan hasil build siap\n");
  return 0;
};

process.exitCode = jalankan();

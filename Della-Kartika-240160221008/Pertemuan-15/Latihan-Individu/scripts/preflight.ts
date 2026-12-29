/**
 * Pertemuan 15 — Pemeriksaan sebelum deployment.
 * Tujuan: memastikan konfigurasi, versi Node.js, dan hasil build siap dipakai
 *         sebelum proses production dijalankan, sehingga kegagalan ditemukan
 *         di pipeline, bukan setelah trafik diarahkan ke instance baru.
 * Cara menjalankan: npm run preflight (setelah npm run build untuk cek dist).
 * Contoh pengujian: NODE_ENV=production npm run preflight tanpa DATABASE_URL
 *                   berhenti dengan exit code 1 dan menyebut variabel tersebut.
 */

import { existsSync } from "node:fs";
import path from "node:path";
import { bacaKonfigurasi, KonfigurasiError, samarkanDatabaseUrl } from "../src/config/env.ts";

/** Versi Node.js minimum yang mendukung TypeScript tanpa transpilasi tambahan. */
const VERSI_MINIMUM = 22;

const akar = path.resolve(import.meta.dirname, "..");

/**
 * Berkas .env hanya dibaca untuk pengembangan lokal. Pada platform deployment,
 * variabel diberikan langsung oleh proses, sehingga ketiadaan berkas bukan
 * kegagalan.
 */
const muatEnvLokal = (): boolean => {
  const berkas = path.join(akar, ".env");
  if (!existsSync(berkas)) return false;
  process.loadEnvFile(berkas);
  return true;
};

/**
 * Versi mayor dibandingkan secara numerik. Node.js 24 dan 26 sama-sama lolos,
 * sedangkan Node.js 20 ditolak karena perilaku `import.meta.dirname` dan
 * `--experimental-strip-types` berbeda.
 */
const periksaVersiNode = (masalah: string[]): string => {
  const versi = process.versions.node;
  const mayor = Number.parseInt(versi.split(".")[0] ?? "0", 10);
  if (!Number.isInteger(mayor) || mayor < VERSI_MINIMUM) {
    masalah.push(`Node.js minimal versi ${VERSI_MINIMUM} (terpasang ${versi})`);
  }
  return versi;
};

/**
 * Build diperiksa ketika proses akan dijalankan dari hasil kompilasi. Pada
 * pengembangan, dist belum ada dan bukan masalah.
 */
const periksaHasilBuild = (masalah: string[], lingkungan: string): boolean => {
  const keluaran = path.join(akar, "dist", "server.js");
  if (lingkungan !== "production") return existsSync(keluaran);
  if (!existsSync(keluaran)) {
    masalah.push("dist/server.js belum ada; jalankan npm run build sebelum deploy");
    return false;
  }
  return true;
};

/**
 * Menjalankan seluruh pemeriksaan preflight dan mengembalikan exit code untuk
 * pipeline. Laporan tetap dicetak ketika konfigurasi tidak valid agar mahasiswa
 * dapat memperbaiki semua masalah dalam satu siklus pemeriksaan.
 */
const jalankan = (): number => {
  const envLokal = muatEnvLokal();
  const masalah: string[] = [];
  const versiNode = periksaVersiNode(masalah);

  let konfigurasi;
  try {
    konfigurasi = bacaKonfigurasi(process.env);
  } catch (galat) {
    if (galat instanceof KonfigurasiError) {
      masalah.push(...galat.masalah);
      konfigurasi = undefined;
    } else {
      throw galat;
    }
  }

  const buildSiap = konfigurasi === undefined
    ? false
    : periksaHasilBuild(masalah, konfigurasi.lingkungan);

  const ringkasan = {
    node: versiNode,
    envLokal,
    lingkungan: konfigurasi?.lingkungan ?? "(tidak valid)",
    port: konfigurasi?.port ?? "-",
    versi: konfigurasi?.versi ?? "-",
    logLevel: konfigurasi?.logLevel ?? "-",
    corsOrigin: konfigurasi?.corsOrigin ?? "-",
    databaseUrl: konfigurasi === undefined ? "-" : samarkanDatabaseUrl(konfigurasi.databaseUrl),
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

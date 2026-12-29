import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import {
  bacaKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
} from "../src/config/env.ts";

const VERSI_MINIMUM_NODE = 22;
const akar = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function muatEnvLokal(): boolean {
  const berkas = path.join(akar, ".env");
  if (!existsSync(berkas)) return false;
  dotenv.config({ path: berkas, quiet: true });
  return true;
}

function periksaVersiNode(masalah: string[]): string {
  const versi = process.versions.node;
  const mayor = Number.parseInt(versi.split(".")[0] ?? "0", 10);
  if (!Number.isInteger(mayor) || mayor < VERSI_MINIMUM_NODE) {
    masalah.push(`Node.js minimal versi ${VERSI_MINIMUM_NODE} (terpasang ${versi})`);
  }
  return versi;
}

function periksaHasilBuild(masalah: string[], lingkungan: string): boolean {
  const keluaran = path.join(akar, "dist", "server.js");
  if (lingkungan !== "production") {
    return existsSync(keluaran);
  }
  if (!existsSync(keluaran)) {
    masalah.push("dist/server.js belum ada; jalankan npm run build sebelum deploy");
    return false;
  }
  return true;
}

function jalankanPreflight(): number {
  const envLokal = muatEnvLokal();
  const masalah: string[] = [];
  const versiNode = periksaVersiNode(masalah);

  let konfigurasi;
  try {
    konfigurasi = bacaKonfigurasi(process.env);
  } catch (error) {
    if (error instanceof KonfigurasiError) {
      masalah.push(...error.masalah);
      konfigurasi = undefined;
    } else {
      throw error;
    }
  }

  const buildSiap =
    konfigurasi === undefined
      ? false
      : periksaHasilBuild(masalah, konfigurasi.NODE_ENV);

  const ringkasan = {
    node: versiNode,
    envLokal,
    lingkungan: konfigurasi?.NODE_ENV ?? "(tidak valid)",
    port: konfigurasi?.PORT ?? "-",
    versi: konfigurasi?.APP_VERSION ?? "-",
    logLevel: konfigurasi?.LOG_LEVEL ?? "-",
    corsOrigin: konfigurasi?.CORS_ORIGIN ?? "*",
    databaseUrl:
      konfigurasi === undefined
        ? "-"
        : samarkanDatabaseUrl(konfigurasi.DATABASE_URL),
    jwtSecretConfigured:
      konfigurasi !== undefined && konfigurasi.JWT_SECRET.length > 0,
    jwtExpiresIn: konfigurasi?.JWT_EXPIRES_IN ?? "-",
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
}

process.exitCode = jalankanPreflight();

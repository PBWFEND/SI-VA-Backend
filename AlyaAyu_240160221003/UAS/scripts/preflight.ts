import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { bacaKonfigurasi, KonfigurasiError, samarkanDatabaseUrl } from "../src/config/env.ts";

export type HasilPreflight = {
  siap: boolean;
  nodeVersi: string;
  lingkungan: string;
  port?: number;
  versiAplikasi?: string;
  database?: string;
  buildSiap: boolean;
  masalah: string[];
};

const NODE_MAJOR_MIN = 22;

export const jalankanPreflight = (
  sumber: Record<string, string | undefined> = process.env,
  jalurBuild: string = resolve(process.cwd(), "dist", "server.js"),
): HasilPreflight => {
  const masalah: string[] = [];
  const nodeVersi = process.versions.node;
  const major = Number(nodeVersi.split(".")[0]);

  if (!Number.isInteger(major) || major < NODE_MAJOR_MIN) {
    masalah.push(`Versi Node.js minimal ${NODE_MAJOR_MIN}, terdeteksi ${nodeVersi}`);
  }

  const buildSiap = existsSync(jalurBuild);
  let lingkungan = "(tidak valid)";
  let port: number | undefined;
  let versiAplikasi: string | undefined;
  let database: string | undefined;

  try {
    const konfig = bacaKonfigurasi(sumber);
    lingkungan = konfig.nodeEnv;
    port = konfig.port;
    versiAplikasi = konfig.appVersion;
    database = samarkanDatabaseUrl(konfig.databaseUrl);
  } catch (error) {
    if (error instanceof KonfigurasiError) {
      masalah.push(...error.masalah);
    } else {
      masalah.push(error instanceof Error ? error.message : "Gagal memvalidasi konfigurasi");
    }
  }

  if (sumber.NODE_ENV?.trim() === "production" && !buildSiap) {
    masalah.push("Artefak build dist/server.js belum tersedia; jalankan npm run build terlebih dahulu");
  }

  return {
    siap: masalah.length === 0,
    nodeVersi,
    lingkungan,
    ...(port !== undefined ? { port } : {}),
    ...(versiAplikasi !== undefined ? { versiAplikasi } : {}),
    ...(database !== undefined ? { database } : {}),
    buildSiap,
    masalah,
  };
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const hasil = jalankanPreflight();
  const teks = JSON.stringify(hasil, null, 2);
  if (hasil.siap) {
    process.stdout.write(`${teks}\n`);
  } else {
    process.stderr.write(`${teks}\n`);
    process.exitCode = 1;
  }
}

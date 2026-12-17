import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import {
  bacaKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
} from "../src/config/env.ts";

const MIN_NODE_MAJOR = 22;
const MIN_NODE_MINOR = 12;

const cekVersiNode = (): string | null => {
  const [majorStr, minorStr] = process.versions.node.split(".");
  const major = Number(majorStr);
  const minor = Number(minorStr);
  if (major < MIN_NODE_MAJOR || (major === MIN_NODE_MAJOR && minor < MIN_NODE_MINOR)) {
    return `Node.js minimal v${MIN_NODE_MAJOR}.${MIN_NODE_MINOR}, terpasang v${process.versions.node}`;
  }
  return null;
};

const jalankanPreflight = (): number => {
  const masalah: string[] = [];
  const envLokalAda = fs.existsSync(path.join(process.cwd(), ".env"));
  const distServerPath = path.join(process.cwd(), "dist", "server.js");
  const buildSiap = fs.existsSync(distServerPath);

  const masalahNode = cekVersiNode();
  if (masalahNode) {
    masalah.push(masalahNode);
  }

  let ringkasan: Record<string, unknown> = {
    node: process.versions.node,
    envLokal: envLokalAda,
    lingkungan: process.env.NODE_ENV ?? "development",
    buildSiap,
  };

  try {
    const cfg = bacaKonfigurasi(process.env);
    if (cfg.nodeEnv === "production" && !buildSiap) {
      masalah.push("Hasil build dist/server.js tidak ditemukan saat NODE_ENV=production");
    }

    ringkasan = {
      node: process.versions.node,
      envLokal: envLokalAda,
      lingkungan: cfg.nodeEnv,
      port: cfg.port,
      versi: cfg.appVersion,
      logLevel: cfg.logLevel,
      corsOrigins: cfg.corsOrigins,
      databaseUrl: samarkanDatabaseUrl(cfg.databaseUrl),
      buildSiap,
    };
  } catch (error) {
    if (error instanceof KonfigurasiError) {
      masalah.push(...error.masalah);
    } else {
      masalah.push(error instanceof Error ? error.message : String(error));
    }
    if ((process.env.NODE_ENV ?? "").trim() === "production" && !buildSiap) {
      masalah.push("Hasil build dist/server.js tidak ditemukan saat NODE_ENV=production");
    }
  }

  const laporan = {
    ...ringkasan,
    masalah,
  };

  console.log(JSON.stringify(laporan, null, 2));
  return masalah.length === 0 ? 0 : 1;
};

process.exitCode = jalankanPreflight();

import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bacaKonfigurasi, samarkanDatabaseUrl } from "../src/config/env.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

const runPreflight = () => {
  const errors: string[] = [];
  const major = Number(process.versions.node.split(".")[0]);
  if (major < 22) {
    errors.push(`Versi Node.js minimal 22, terdeteksi ${process.versions.node}`);
  }

  let config;
  try {
    config = bacaKonfigurasi(process.env);
  } catch (err) {
    errors.push(err instanceof Error ? err.message : String(err));
  }

  const distEntry = path.join(projectRoot, "dist", "server.js");
  if ((process.env.NODE_ENV ?? "development") === "production" && !existsSync(distEntry)) {
    errors.push("Berkas build dist/server.js belum tersedia. Jalankan npm run build terlebih dahulu.");
  }

  if (errors.length > 0) {
    console.error("[PREFLIGHT GAGAL]");
    for (const e of errors) console.error(`- ${e}`);
    process.exit(1);
  }

  console.log(
    JSON.stringify({
      status: "ok",
      nodeVersion: process.versions.node,
      nodeEnv: config?.nodeEnv,
      port: config?.port,
      databaseUrl: config ? samarkanDatabaseUrl(config.databaseUrl) : "",
      corsOrigin: config?.corsOrigin,
      batasTutupMs: config?.batasTutupMs,
    })
  );
  process.exit(0);
};

runPreflight();

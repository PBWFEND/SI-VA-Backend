import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, renameSync } from "node:fs";
import type { Server } from "node:http";
import path from "node:path";
import { bacaKonfigurasi } from "./src/config.ts";
import { app } from "./src/app.ts";
import { prisma } from "./src/client.ts";

interface StepResult {
  no: number;
  skenario: string;
  status: "PASS" | "FAIL";
  detail: string;
}

const results: StepResult[] = [];
let idx = 1;

function record(skenario: string, cond: boolean, detail: string) {
  results.push({ no: idx++, skenario, status: cond ? "PASS" : "FAIL", detail });
  console.log(`${cond ? "✔ [PASS]" : "✖ [FAIL]"} #${results.length} ${skenario} | ${detail}`);
}

function runPreflight(
  envOverrides: Record<string, string | undefined>,
  ignoreLocalDotenv = false
) {
  const cleanEnv: NodeJS.ProcessEnv = { ...process.env };
  for (const key of [
    "NODE_ENV",
    "PORT",
    "DATABASE_URL",
    "LOG_LEVEL",
    "BATAS_TUTUP_MS",
    "SHUTDOWN_TIMEOUT_MS",
    "CORS_ORIGIN",
  ]) {
    delete cleanEnv[key];
  }
  if (ignoreLocalDotenv) {
    cleanEnv.DOTENV_CONFIG_PATH = ".env.nonexistent-test";
  }
  for (const [k, v] of Object.entries(envOverrides)) {
    if (v !== undefined) cleanEnv[k] = v;
  }
  return spawnSync("node", ["scripts/preflight.mjs"], {
    env: cleanEnv,
    encoding: "utf8",
  });
}

async function main() {
  console.log("==============================================================");
  console.log(" LATIHAN INDIVIDU PERTEMUAN 15 - MARSYA NURDRIANTI (240160221022)");
  console.log("==============================================================\n");

  // 1. Validasi bacaKonfigurasi dengan CORS_ORIGIN valid
  const cfgValid = bacaKonfigurasi({
    NODE_ENV: "production",
    PORT: "3000",
    DATABASE_URL: "file:./prisma/dev.db",
    LOG_LEVEL: "info",
    SHUTDOWN_TIMEOUT_MS: "10000",
    CORS_ORIGIN: "http://localhost:3000, https://absensi.si-va.test",
  });
  record(
    "bacaKonfigurasi menerima CORS_ORIGIN valid (multi-origin)",
    cfgValid.corsOrigins.length === 2 && cfgValid.corsOrigins[1] === "https://absensi.si-va.test",
    cfgValid.corsOrigins.join(", ")
  );

  // 2. Validasi PORT=70000 ditolak
  let port70000Msg = "";
  try {
    bacaKonfigurasi({
      NODE_ENV: "production",
      PORT: "70000",
      DATABASE_URL: "file:./prisma/dev.db",
      LOG_LEVEL: "info",
      SHUTDOWN_TIMEOUT_MS: "10000",
      CORS_ORIGIN: "http://localhost:3000",
    });
  } catch (err) {
    port70000Msg = err instanceof Error ? err.message : String(err);
  }
  record(
    "bacaKonfigurasi menolak PORT=70000",
    port70000Msg.includes("PORT wajib berupa bilangan bulat 1-65535"),
    port70000Msg.replace(/\s+/g, " ")
  );

  // 3. Validasi CORS_ORIGIN tidak valid + multiple error dikumpulkan sekaligus
  let multiErrMsg = "";
  try {
    bacaKonfigurasi({
      NODE_ENV: "production",
      PORT: "70000",
      DATABASE_URL: "postgres://invalid",
      LOG_LEVEL: "verbose",
      SHUTDOWN_TIMEOUT_MS: "0",
      CORS_ORIGIN: "bukan-url",
    });
  } catch (err) {
    multiErrMsg = err instanceof Error ? err.message : String(err);
  }
  record(
    "bacaKonfigurasi melaporkan semua error konfigurasi sekaligus",
    multiErrMsg.includes("PORT") &&
      multiErrMsg.includes("DATABASE_URL") &&
      multiErrMsg.includes("LOG_LEVEL") &&
      multiErrMsg.includes("SHUTDOWN_TIMEOUT_MS") &&
      multiErrMsg.includes("CORS_ORIGIN"),
    "5 error konfigurasi terdeteksi bersamaan"
  );

  // 4. Preflight tanpa NODE_ENV vs dengan NODE_ENV=production tanpa variabel wajib
  const noNodeEnv = runPreflight({}, true);
  record(
    "npm run preflight tanpa NODE_ENV berhasil (development defaults)",
    noNodeEnv.status === 0,
    `exit=${noNodeEnv.status} | ${(noNodeEnv.stdout || noNodeEnv.stderr).trim()}`
  );

  const prodWithoutVars = runPreflight({ NODE_ENV: "production" }, true);
  record(
    "NODE_ENV=production preflight gagal bila variabel wajib kosong",
    prodWithoutVars.status === 1,
    `exit=${prodWithoutVars.status}`
  );

  // 5. Uji dist/ dihapus sementara vs tersedia pada NODE_ENV=production
  const distPath = path.resolve(process.cwd(), "dist");
  const distBackupPath = path.resolve(process.cwd(), "dist.__bak_test");
  const hadDist = existsSync(distPath);
  if (hadDist) {
    renameSync(distPath, distBackupPath);
  }
  try {
    const prodNoDist = runPreflight(
      {
        NODE_ENV: "production",
        PORT: "3000",
        DATABASE_URL: "file:./prisma/dev.db",
        LOG_LEVEL: "info",
        SHUTDOWN_TIMEOUT_MS: "10000",
        CORS_ORIGIN: "http://localhost:3000",
      },
      true
    );
    record(
      "NODE_ENV=production preflight gagal ketika dist/ tidak ada",
      prodNoDist.status === 1 && prodNoDist.stderr.includes("dist/server.js"),
      `exit=${prodNoDist.status} | ${prodNoDist.stderr.trim().replace(/\s+/g, " ")}`
    );
  } finally {
    if (hadDist && existsSync(distBackupPath)) {
      renameSync(distBackupPath, distPath);
    }
  }

  // 6. Uji endpoint /health, /ready, dan header CORS
  const server = await new Promise<Server>((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  const addr = server.address();
  assert(addr && typeof addr !== "string");
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  try {
    const rHealth = await fetch(`${baseUrl}/health`);
    const bHealth = (await rHealth.json()) as { status?: string };
    record(
      "GET /health mengembalikan 200",
      rHealth.status === 200 && bHealth.status === "ok",
      JSON.stringify(bHealth)
    );

    const rReady = await fetch(`${baseUrl}/ready`);
    const bReady = (await rReady.json()) as { status?: string };
    record(
      "GET /ready mengembalikan 200",
      rReady.status === 200 && bReady.status === "ready",
      JSON.stringify(bReady)
    );

    const rCorsOk = await fetch(`${baseUrl}/health`, {
      headers: { Origin: "http://localhost:3000" },
    });
    record(
      "Origin terdaftar mendapat Access-Control-Allow-Origin",
      rCorsOk.headers.get("access-control-allow-origin") === "http://localhost:3000",
      String(rCorsOk.headers.get("access-control-allow-origin"))
    );

    const rCorsDenied = await fetch(`${baseUrl}/health`, {
      headers: { Origin: "https://evil.test" },
    });
    record(
      "Origin tidak terdaftar tidak mendapat Access-Control-Allow-Origin",
      rCorsDenied.headers.get("access-control-allow-origin") === null,
      String(rCorsDenied.headers.get("access-control-allow-origin"))
    );
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
    await prisma.$disconnect();
  }

  const passed = results.filter((r) => r.status === "PASS").length;
  console.log(`\nRekapitulasi: ${passed}/${results.length} PASS`);
  if (passed !== results.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error("Test gagal:", err);
  process.exitCode = 1;
});

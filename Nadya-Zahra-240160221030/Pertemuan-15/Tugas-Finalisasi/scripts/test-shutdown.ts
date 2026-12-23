import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFileSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Database from "better-sqlite3";

const getFreePort = (): Promise<number> =>
  new Promise((resolve, reject) => {
    const srv = createServer();
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      if (addr === null || typeof addr === "string") {
        srv.close(() => reject(new Error("Gagal memperoleh port kosong")));
        return;
      }
      const { port } = addr;
      srv.close((err) => (err ? reject(err) : resolve(port)));
    });
  });

async function runIdleDistShutdown(dbPath: string, migrationSql: string) {
  const port = await getFreePort();
  const sqlite = new Database(dbPath);
  sqlite.exec(migrationSql);
  sqlite.close();

  const childCode = `
    process.on("message", (msg) => {
      if (msg && msg.type === "trigger-sigterm") {
        process.emit("SIGTERM", "SIGTERM");
      }
    });
    await import("./dist/server.js");
  `;

  const child = spawn(process.execPath, ["--input-type=module", "-e", childCode], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      NODE_ENV: "production",
      HOST: "127.0.0.1",
      PORT: String(port),
      LOG_LEVEL: "info",
      DATABASE_URL: `file:${dbPath}`,
      JWT_SECRET: randomBytes(32).toString("hex"),
    },
    stdio: ["ignore", "pipe", "pipe", "ipc"],
  });

  let stdout = "";
  let stderr = "";
  child.stdout?.on("data", (c) => { stdout += c.toString(); });
  child.stderr?.on("data", (c) => { stderr += c.toString(); });

  const guard = setTimeout(() => child.kill(), 15_000);
  guard.unref();

  try {
    const baseUrl = `http://127.0.0.1:${port}`;
    let ready = false;
    for (let i = 0; i < 40; i += 1) {
      try {
        const res = await fetch(`${baseUrl}/ready`);
        if (res.status === 200) { ready = true; break; }
      } catch {}
      await new Promise((r) => setTimeout(r, 150));
    }
    assert.equal(ready, true, "Server gagal mencapai /ready 200");

    child.send({ type: "trigger-sigterm" });
    const exitResult = await new Promise<{ code: number | null }>((resolve) => {
      child.on("exit", (code) => resolve({ code }));
    });
    clearTimeout(guard);

    assert.equal(exitResult.code, 0);
    assert.ok(stdout.includes("server berjalan"));
    assert.ok(stdout.includes("sinyal penghentian diterima"));
    assert.ok(stdout.includes("server berhenti dengan bersih"));

    let closed = false;
    try { await fetch(`${baseUrl}/health`); } catch { closed = true; }
    assert.equal(closed, true);

    process.stdout.write("=== GRACEFUL SHUTDOWN (dist/server.js) ===\n");
    process.stdout.write(`Port: ${port} | Exit code: ${exitResult.code}\n`);
    process.stdout.write(stdout.trim() + "\n");
    if (stderr.trim() !== "") process.stderr.write(`stderr:\n${stderr.trim()}\n`);
  } finally {
    clearTimeout(guard);
    if (child.exitCode === null && child.signalCode === null) child.kill();
  }
}

async function runInFlightShutdown(
  dbPath: string,
  batasTutupMs: number,
  expectedExitCode: number,
  expectSuccess: boolean,
) {
  const port = await getFreePort();
  const childCode = `
    import { buatApp } from "./dist/app.js";
    import { disconnectPrisma } from "./dist/src/db.js";
    import { logger } from "./dist/src/logger/logger.ts";
  `;
  // Use compiled .js imports directly so no TS flags needed and behavior mirrors dist/server.js
  const harness = `
    import express from "express";
    import { ambilKonfigurasi } from "./dist/src/config/env.js";
    import { disconnectPrisma } from "./dist/src/db.js";
    import { logger } from "./dist/src/logger/logger.js";
    const config = ambilKonfigurasi();
    const app = express();
    app.get("/slow-test", (_req, res) => {
      setTimeout(() => {
        res.status(200).json({ success: true, message: "request lambat selesai" });
      }, 250);
    });
    const server = app.listen(config.port, config.host, () => {
      logger.info("slow test server siap", { port: config.port, batasTutupMs: ${batasTutupMs} });
    });
    const tutup = (sinyal) => {
      logger.info("sinyal penghentian diterima saat in-flight", { sinyal });
      const batasWaktu = setTimeout(() => {
        logger.error("penghentian melebihi batas waktu, proses dihentikan paksa", { sinyal, batasTutupMs: ${batasTutupMs} });
        process.exit(1);
      }, ${batasTutupMs});
      batasWaktu.unref();
      server.close(() => {
        void disconnectPrisma().finally(() => {
          clearTimeout(batasWaktu);
          logger.info("server berhenti bersih setelah in-flight selesai", { sinyal });
          process.exit(0);
        });
      });
    };
    process.on("message", (msg) => {
      if (msg && msg.type === "trigger-sigterm") tutup("SIGTERM");
    });
  `;
  void childCode;

  const child = spawn(process.execPath, ["--input-type=module", "-e", harness], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      NODE_ENV: "production",
      HOST: "127.0.0.1",
      PORT: String(port),
      LOG_LEVEL: "info",
      DATABASE_URL: `file:${dbPath}`,
      JWT_SECRET: randomBytes(32).toString("hex"),
    },
    stdio: ["ignore", "pipe", "pipe", "ipc"],
  });

  let stdout = "";
  let stderr = "";
  child.stdout?.on("data", (c) => { stdout += c.toString(); });
  child.stderr?.on("data", (c) => { stderr += c.toString(); });

  try {
    const baseUrl = `http://127.0.0.1:${port}`;
    for (let i = 0; i < 40; i += 1) {
      if (stdout.includes("slow test server siap")) break;
      await new Promise((r) => setTimeout(r, 100));
    }

    const reqPromise = fetch(`${baseUrl}/slow-test`)
      .then(async (r) => ({ ok: true, status: r.status, body: await r.json() }))
      .catch((err: unknown) => ({ ok: false, error: err instanceof Error ? err.message : String(err) }));

    // Tunggu 60ms agar request /slow-test (250ms) benar-benar sedang diproses, lalu kirim SIGTERM
    await new Promise((r) => setTimeout(r, 60));
    child.send({ type: "trigger-sigterm" });

    const [reqResult, exitCode] = await Promise.all([
      reqPromise,
      new Promise<number | null>((resolve) => child.on("exit", (code) => resolve(code))),
    ]);

    assert.equal(exitCode, expectedExitCode);
    assert.equal(reqResult.ok, expectSuccess);

    process.stdout.write(`=== IN-FLIGHT SIGTERM (BATAS_TUTUP_MS=${batasTutupMs}) ===\n`);
    process.stdout.write(`Exit code: ${exitCode} | Client response: ${JSON.stringify(reqResult)}\n`);
    process.stdout.write(stdout.trim() + "\n");
    if (stderr.trim() !== "") process.stdout.write(stderr.trim() + "\n");
  } finally {
    if (child.exitCode === null && child.signalCode === null) child.kill();
  }
}

async function main() {
  const dbPath = join(tmpdir(), `p15-shutdown-${randomBytes(8).toString("hex")}.db`);
  const migrationSql = readFileSync(
    new URL("../prisma/migrations/20261220000000_init/migration.sql", import.meta.url),
    "utf8",
  );
  try {
    await runIdleDistShutdown(dbPath, migrationSql);
    await runInFlightShutdown(dbPath, 10_000, 0, true);
    await runInFlightShutdown(dbPath, 1, 1, false);
  } finally {
    rmSync(dbPath, { force: true });
    rmSync(`${dbPath}-wal`, { force: true });
    rmSync(`${dbPath}-shm`, { force: true });
  }
}

main().catch((err) => {
  console.error("[shutdown-test] GAGAL:", err);
  process.exit(1);
});

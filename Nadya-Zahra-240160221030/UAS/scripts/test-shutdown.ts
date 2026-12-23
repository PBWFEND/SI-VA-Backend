import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Database from "better-sqlite3";
import { readFileSync } from "node:fs";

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

async function main() {
  const port = await getFreePort();
  const dbPath = join(tmpdir(), `si-absensi-shutdown-${randomBytes(8).toString("hex")}.db`);
  const migrationSql = readFileSync(
    new URL("../prisma/migrations/20261220000000_init/migration.sql", import.meta.url),
    "utf8",
  );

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
  child.stdout?.on("data", (chunk) => {
    stdout += chunk.toString();
  });
  child.stderr?.on("data", (chunk) => {
    stderr += chunk.toString();
  });

  const killGuard = setTimeout(() => {
    child.kill();
    console.error("[shutdown-test] Timeout menunggu child berhenti; child dihentikan.");
    process.exit(1);
  }, 15_000);
  killGuard.unref();

  try {
    const baseUrl = `http://127.0.0.1:${port}`;
    let ready = false;
    for (let i = 0; i < 40; i += 1) {
      try {
        const res = await fetch(`${baseUrl}/ready`);
        if (res.status === 200) {
          ready = true;
          break;
        }
      } catch {
        // Server belum siap menerima koneksi
      }
      await new Promise((r) => setTimeout(r, 150));
    }

    assert.equal(ready, true, "Server gagal mencapai /ready 200 dalam batas waktu");

    // Kirim sinyal penghentian SIGTERM (via IPC di Windows agar listener SIGTERM Node terpanggil nyata)
    child.send({ type: "trigger-sigterm" });

    const exitResult = await new Promise<{ code: number | null; signal: NodeJS.Signals | null }>(
      (resolve) => {
        child.on("exit", (code, signal) => resolve({ code, signal }));
      },
    );

    clearTimeout(killGuard);

    assert.equal(exitResult.code, 0, `Exit code diharapkan 0, diterima ${exitResult.code}`);
    assert.ok(stdout.includes("server berjalan"), "Log startup tidak ditemukan");
    assert.ok(stdout.includes("sinyal penghentian diterima"), "Log penerimaan SIGTERM tidak ditemukan");
    assert.ok(stdout.includes("server berhenti dengan bersih"), "Log penutupan bersih tidak ditemukan");

    // Pastikan setelah shutdown port tidak lagi melayani koneksi baru
    let connectionRefusedAfterExit = false;
    try {
      await fetch(`${baseUrl}/health`);
    } catch {
      connectionRefusedAfterExit = true;
    }
    assert.equal(connectionRefusedAfterExit, true, "Server masih menerima koneksi setelah shutdown");

    process.stdout.write("=== GRACEFUL SHUTDOWN VERIFICATION OUTPUT ===\n");
    process.stdout.write(`Port: ${port} | Exit code: ${exitResult.code}\n`);
    process.stdout.write(stdout.trim() + "\n");
    if (stderr.trim() !== "") {
      process.stderr.write(`stderr:\n${stderr.trim()}\n`);
    }
  } finally {
    clearTimeout(killGuard);
    if (child.exitCode === null && child.signalCode === null) {
      child.kill();
    }
    rmSync(dbPath, { force: true });
    rmSync(`${dbPath}-wal`, { force: true });
    rmSync(`${dbPath}-shm`, { force: true });
  }
}

main().catch((err) => {
  console.error("[shutdown-test] GAGAL:", err);
  process.exit(1);
});

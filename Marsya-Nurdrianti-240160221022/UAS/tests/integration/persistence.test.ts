import test from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..", "..");
const tempDbPath = path.resolve(projectRoot, "prisma", `uas-persist-temp-${process.pid}.db`);
const tempDbUrl = `file:${tempDbPath.replace(/\\/g, "/")}`;

function cleanupTempDb(): void {
  for (const suffix of ["", "-journal", "-wal", "-shm"]) {
    const target = `${tempDbPath}${suffix}`;
    if (target.includes("uas-persist-temp-") && existsSync(target)) {
      rmSync(target, { force: true });
    }
  }
}

async function waitForHealth(port: number, timeoutMs = 8000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/ready`);
      if (res.status === 200) return;
    } catch {
      // retry until server is ready
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Server pada port ${port} tidak siap dalam ${timeoutMs}ms`);
}

function startServer(port: number) {
  return spawn(process.execPath, ["dist/src/server.js"], {
    cwd: projectRoot,
    env: {
      ...process.env,
      NODE_ENV: "production",
      PORT: String(port),
      DATABASE_URL: tempDbUrl,
      LOG_LEVEL: "silent",
      SHUTDOWN_TIMEOUT_MS: "10000",
      CORS_ORIGIN: "http://localhost:3000",
      JWT_SECRET: "persist-test-secret-minimal-32-bytes-panjang-2026",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
}

async function stopServer(proc: ReturnType<typeof spawn>): Promise<void> {
  if (proc.exitCode !== null) return;
  await new Promise<void>((resolve) => {
    proc.once("exit", () => resolve());
    proc.kill();
  });
}

test("Persistensi SQLite: data tetap tersedia setelah server dihentikan dan dijalankan kembali", async () => {
  cleanupTempDb();
  const port1 = 3511;
  const port2 = 3512;
  const uniqueEmail = `persist-${Date.now()}@test.local`;
  const uniqueNim = `2408${String(Date.now()).slice(-8)}`;
  const password = "PersistPassword123!";

  try {
    // 1. Terapkan migrasi pada database sementara yang terisolasi
    const migrate = spawnSync("npx", ["prisma", "migrate", "deploy"], {
      cwd: projectRoot,
      env: { ...process.env, DATABASE_URL: tempDbUrl },
      shell: true,
      encoding: "utf8",
    });
    assert.equal(migrate.status, 0, `Migrate gagal: ${migrate.stderr || migrate.stdout}`);

    // 2. Sesi server pertama: registrasi pengguna baru
    const server1 = startServer(port1);
    let createdUserId = 0;
    try {
      await waitForHealth(port1);
      const reg = await fetch(`http://127.0.0.1:${port1}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: "Mahasiswa Persistensi",
          email: uniqueEmail,
          nim: uniqueNim,
          password,
        }),
      });
      const regBody = (await reg.json()) as { success: boolean; data: { id: number; email: string } };
      assert.equal(reg.status, 201);
      assert.equal(regBody.success, true);
      createdUserId = regBody.data.id;
    } finally {
      await stopServer(server1);
    }

    // 3. Sesi server kedua (proses baru): login dan verifikasi data masih tersimpan
    const server2 = startServer(port2);
    try {
      await waitForHealth(port2);
      const login = await fetch(`http://127.0.0.1:${port2}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: uniqueEmail, password }),
      });
      const loginBody = (await login.json()) as {
        success: boolean;
        data: { token: string; user: { id: number; email: string; nim: string; role: string } };
      };
      assert.equal(login.status, 200);
      assert.equal(loginBody.data.user.id, createdUserId);
      assert.equal(loginBody.data.user.email, uniqueEmail);
      assert.equal(loginBody.data.user.nim, uniqueNim);
      assert.equal(loginBody.data.user.role, "MAHASISWA");

      const me = await fetch(`http://127.0.0.1:${port2}/api/auth/me`, {
        headers: { Authorization: `Bearer ${loginBody.data.token}` },
      });
      const meBody = (await me.json()) as { success: boolean; data: { id: number } };
      assert.equal(me.status, 200);
      assert.equal(meBody.data.id, createdUserId);
    } finally {
      await stopServer(server2);
    }
  } finally {
    cleanupTempDb();
  }
});

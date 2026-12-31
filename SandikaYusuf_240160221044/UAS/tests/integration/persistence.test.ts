/**
 * Uji persistensi database SQLite melintasi restart proses server production
 * (node dist/server.js) menggunakan database sementara khusus pengujian UAS.
 */

import assert from "node:assert/strict";
import { execSync, spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "../..");
const distServer = path.join(projectRoot, "dist", "server.js");

const startServer = async (port: number, dbUrl: string): Promise<ChildProcess> => {
  const proc = spawn(process.execPath, ["dist/server.js"], {
    cwd: projectRoot,
    env: {
      ...process.env,
      NODE_ENV: "production",
      LOG_LEVEL: "error",
      PORT: String(port),
      DATABASE_URL: dbUrl,
      JWT_SECRET: "uas_persistence_test_secret_minimal_32_karakter_2026",
      JWT_EXPIRES_IN: "15m",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  const baseUrl = `http://127.0.0.1:${port}`;
  let ready = false;
  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 200));
    try {
      const res = await fetch(`${baseUrl}/ready`);
      if (res.status === 200) {
        ready = true;
        break;
      }
    } catch {
      // tunggu server listening
    }
  }
  if (!ready) {
    proc.kill();
    throw new Error(`dist/server.js gagal siap pada port ${port}`);
  }
  return proc;
};

const stopServer = async (proc: ChildProcess): Promise<void> => {
  if (proc.exitCode !== null) return;
  const closed = new Promise<void>((resolve) => proc.once("close", () => resolve()));
  proc.kill();
  await closed;
};

describe("Persistensi SQLite setelah restart dist/server.js", () => {
  it("data mahasiswa yang dibuat tetap ada setelah server dihentikan dan dinyalakan ulang", async () => {
    assert.equal(fs.existsSync(distServer), true, "Jalankan npm run build sebelum uji persistensi");

    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "siva-uas-persist-"));
    const dbUrl = `file:${path.join(tempDir, "persist.db").replace(/\\/g, "/")}`;
    const port = 3098;
    const baseUrl = `http://127.0.0.1:${port}`;

    let proc1: ChildProcess | undefined;
    let proc2: ChildProcess | undefined;
    try {
      execSync("npx prisma migrate deploy", {
        cwd: projectRoot,
        env: { ...process.env, DATABASE_URL: dbUrl },
        stdio: "pipe",
      });

      // Start #1: buat user ADMIN dan 1 mahasiswa
      proc1 = await startServer(port, dbUrl);

      const reg = await fetch(`${baseUrl}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nim: "240160229800",
          nama: "Admin Persist",
          email: "persist@example.com",
          password: "PasswordPersist123!",
          role: "ADMIN",
        }),
      });
      assert.equal(reg.status, 201);

      const login = await fetch(`${baseUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "persist@example.com", password: "PasswordPersist123!" }),
      });
      const token = ((await login.json()) as { token: string }).token;

      const created = await fetch(`${baseUrl}/api/mahasiswa`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          nim: "240160229801",
          nama: "Mahasiswa Persisten",
          prodi: "Sistem Informasi",
          angkatan: 2024,
        }),
      });
      assert.equal(created.status, 201);
      const id = ((await created.json()) as { data: { id: number } }).data.id;

      // Hentikan server #1
      await stopServer(proc1);
      proc1 = undefined;

      // Start #2 dengan database yang sama
      proc2 = await startServer(port, dbUrl);
      const fetched = await fetch(`${baseUrl}/api/mahasiswa/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      assert.equal(fetched.status, 200);
      const data = ((await fetched.json()) as { data: { id: number; nim: string; nama: string } }).data;
      assert.equal(data.id, id);
      assert.equal(data.nim, "240160229801");
      assert.equal(data.nama, "Mahasiswa Persisten");
    } finally {
      if (proc1) await stopServer(proc1);
      if (proc2) await stopServer(proc2);
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });
});

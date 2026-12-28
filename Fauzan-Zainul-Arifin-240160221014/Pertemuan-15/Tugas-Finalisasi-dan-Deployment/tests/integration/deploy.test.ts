import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Server } from "node:http";
import { after, before, describe, it } from "node:test";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "../..");

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "siva-p15-test-"));
const tempDbUrl = `file:${path.join(tempDir, "p15-test.db").replace(/\\/g, "/")}`;

process.env.NODE_ENV = "test";
process.env.LOG_LEVEL = "error";
process.env.DATABASE_URL = tempDbUrl;
process.env.JWT_SECRET = "p15_test_only_secret_bukan_credential_produksi_2026";
process.env.JWT_EXPIRES_IN = "15m";

execSync("npx prisma migrate deploy", {
  cwd: projectRoot,
  env: { ...process.env, DATABASE_URL: tempDbUrl },
  stdio: "pipe",
});

const { app } = await import("../../app.ts");
const { prisma } = await import("../../client.ts");

let server: Server;
let baseUrl: string;
let adminToken: string;

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (addr === null || typeof addr === "string") throw new Error("Alamat server tidak tersedia");
  baseUrl = `http://127.0.0.1:${addr.port}`;

  await fetch(`${baseUrl}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nim: "240160229300",
      nama: "Admin P15",
      email: "admin.p15@example.com",
      password: "PasswordTest123!",
      role: "ADMIN",
    }),
  });
  const loginRes = await fetch(`${baseUrl}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin.p15@example.com", password: "PasswordTest123!" }),
  });
  adminToken = ((await loginRes.json()) as { token: string }).token;
});

after(async () => {
  await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  await prisma.$disconnect();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

describe("Integrasi Deployment Mahasiswa API (P15)", () => {
  it("GET /health mengembalikan 200 (liveness) dan X-Request-Id", async () => {
    const res = await fetch(`${baseUrl}/health`);
    const body = (await res.json()) as { success: boolean; status: string; requestId: string };
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.status, "hidup");
    assert.equal(body.requestId, res.headers.get("x-request-id"));
  });

  it("GET /ready mengembalikan 200 (readiness) dengan pemeriksaan database true", async () => {
    const res = await fetch(`${baseUrl}/ready`);
    const body = (await res.json()) as { status: string; pemeriksaan: { database: boolean; konfigurasi: boolean } };
    assert.equal(res.status, 200);
    assert.equal(body.status, "siap");
    assert.deepEqual(body.pemeriksaan, { konfigurasi: true, database: true });
  });

  it("GET /openapi.json dan /docs tetap tersedia", async () => {
    const docRes = await fetch(`${baseUrl}/openapi.json`);
    const docBody = (await docRes.json()) as { openapi: string };
    assert.equal(docRes.status, 200);
    assert.equal(docBody.openapi, "3.1.0");

    const htmlRes = await fetch(`${baseUrl}/docs`);
    const html = await htmlRes.text();
    assert.equal(htmlRes.status, 200);
    assert.match(html, /\/openapi\.json/);
  });

  it("alur CRUD /api/mahasiswa dan error kontrak berjalan benar", async () => {
    const createRes = await fetch(`${baseUrl}/api/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        nim: "240160229301",
        nama: "Fauzan P15",
        prodi: "Sistem Informasi",
        angkatan: 2024,
      }),
    });
    const created = (await createRes.json()) as { data: { id: number } };
    assert.equal(createRes.status, 201);

    const dupRes = await fetch(`${baseUrl}/api/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        nim: "240160229301",
        nama: "Duplikat",
        prodi: "Sistem Informasi",
        angkatan: 2024,
      }),
    });
    assert.equal(dupRes.status, 409);
    assert.equal(((await dupRes.json()) as { code: string }).code, "CONFLICT");

    const delRes = await fetch(`${baseUrl}/api/mahasiswa/${created.data.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(delRes.status, 200);
  });
});

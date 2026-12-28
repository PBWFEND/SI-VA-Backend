/**
 * Test integrasi P14: memverifikasi /openapi.json, /docs, dan kesesuaian
 * response aktual P12 terhadap schema OpenAPI 3.1.0 memakai SQLite sementara.
 */

import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Server } from "node:http";
import { after, before, describe, it } from "node:test";
import { buatWrapperApp } from "../../docs-app.ts";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema } from "../../src/docs/skema.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const p12Root = path.resolve(__dirname, "../../../../Pertemuan-12/Tugas-Ketahanan-Operasional");

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "siva-p14-test-"));
const tempDbUrl = `file:${path.join(tempDir, "p14-test.db").replace(/\\/g, "/")}`;

process.env.NODE_ENV = "test";
process.env.LOG_LEVEL = "error";
process.env.DATABASE_URL = tempDbUrl;
process.env.JWT_SECRET = "p14_test_only_secret_bukan_credential_produksi_2026";
process.env.JWT_EXPIRES_IN = "15m";

execSync("npx prisma migrate deploy", {
  cwd: p12Root,
  env: { ...process.env, DATABASE_URL: tempDbUrl },
  stdio: "pipe",
});

const { app: p12App } = await import("../../../../Pertemuan-12/Tugas-Ketahanan-Operasional/app.ts");
const { prisma } = await import("../../../../Pertemuan-12/Tugas-Ketahanan-Operasional/client.ts");

const skema = dokumenOpenAPI.components.schemas;
let server: Server;
let baseUrl: string;
let adminToken: string;

before(async () => {
  const wrapper = buatWrapperApp(p12App);
  server = wrapper.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (addr === null || typeof addr === "string") throw new Error("Alamat server tidak tersedia");
  baseUrl = `http://127.0.0.1:${addr.port}`;

  await fetch(`${baseUrl}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nim: "240160229200",
      nama: "Admin Test P14",
      email: "admin.p14@example.com",
      password: "PasswordTest123!",
      role: "ADMIN",
    }),
  });
  const loginRes = await fetch(`${baseUrl}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin.p14@example.com", password: "PasswordTest123!" }),
  });
  const loginBody = (await loginRes.json()) as { token: string };
  adminToken = loginBody.token;
});

after(async () => {
  await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  await prisma.$disconnect();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

describe("Integrasi OpenAPI & Mahasiswa API (P14)", () => {
  it("GET /openapi.json mengembalikan dokumen 3.1.0 dengan Cache-Control: no-store", async () => {
    const res = await fetch(`${baseUrl}/openapi.json`);
    const body = (await res.json()) as { openapi: string; paths: Record<string, unknown> };
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store");
    assert.equal(body.openapi, "3.1.0");
    assert.deepEqual(body, dokumenOpenAPI);
  });

  it("GET /docs menyajikan HTML berisi daftar endpoint dan tautan /openapi.json", async () => {
    const res = await fetch(`${baseUrl}/docs`);
    const html = await res.text();
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store");
    assert.match(html, /\/openapi\.json/);
    assert.match(html, /POST \/api\/mahasiswa/);
    assert.match(html, /GET \/api\/mahasiswa\/\{id\}/);
  });

  it("response GET /health sesuai skema ResponsPesan", async () => {
    const res = await fetch(`${baseUrl}/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(cocokSkema({ $ref: "#/components/schemas/ResponsPesan" }, body, skema), true);
  });

  it("response CRUD /api/mahasiswa sesuai skema OpenAPI dan status terdokumentasi", async () => {
    const createRes = await fetch(`${baseUrl}/api/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        nim: "240160229201",
        nama: "Mahasiswa Uji P14",
        prodi: "Sistem Informasi",
        angkatan: 2024,
      }),
    });
    const createBody = (await createRes.json()) as { data: { id: number } };
    assert.equal(createRes.status, 201);
    assert.ok(dokumenOpenAPI.paths["/api/mahasiswa"]?.post?.responses["201"]);
    assert.equal(cocokSkema({ $ref: "#/components/schemas/ResponsMahasiswa" }, createBody, skema), true);

    const listRes = await fetch(`${baseUrl}/api/mahasiswa`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const listBody = await listRes.json();
    assert.equal(listRes.status, 200);
    assert.equal(cocokSkema({ $ref: "#/components/schemas/ResponsDaftarMahasiswa" }, listBody, skema), true);

    const detailRes = await fetch(`${baseUrl}/api/mahasiswa/${createBody.data.id}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const detailBody = await detailRes.json();
    assert.equal(detailRes.status, 200);
    assert.equal(cocokSkema({ $ref: "#/components/schemas/ResponsMahasiswa" }, detailBody, skema), true);

    const delRes = await fetch(`${baseUrl}/api/mahasiswa/${createBody.data.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const delBody = await delRes.json();
    assert.equal(delRes.status, 200);
    assert.equal(cocokSkema({ $ref: "#/components/schemas/ResponsMahasiswa" }, delBody, skema), true);
  });

  it("response error 404 sesuai skema ResponsError", async () => {
    const res = await fetch(`${baseUrl}/api/mahasiswa/999999`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const body = (await res.json()) as { code: string; requestId: string };
    assert.equal(res.status, 404);
    assert.equal(body.code, "NOT_FOUND");
    assert.equal(body.requestId, res.headers.get("x-request-id"));
    assert.equal(cocokSkema({ $ref: "#/components/schemas/ResponsError" }, body, skema), true);
  });
});

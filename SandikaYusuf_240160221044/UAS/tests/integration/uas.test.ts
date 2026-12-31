/**
 * Integration test komprehensif UAS Final Project — Sistem Informasi Akademik /
 * Manajemen Data Mahasiswa. Memakai SQLite sementara yang terisolasi.
 */

import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Server } from "node:http";
import { after, before, beforeEach, describe, it } from "node:test";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "../..");

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "siva-uas-test-"));
const tempDbUrl = `file:${path.join(tempDir, "uas-test.db").replace(/\\/g, "/")}`;

process.env.NODE_ENV = "test";
process.env.LOG_LEVEL = "error";
process.env.DATABASE_URL = tempDbUrl;
process.env.JWT_SECRET = "uas_test_only_secret_bukan_credential_produksi_2026";
process.env.JWT_EXPIRES_IN = "15m";

execSync("npx prisma migrate deploy", {
  cwd: projectRoot,
  env: { ...process.env, DATABASE_URL: tempDbUrl },
  stdio: "pipe",
});

const { app } = await import("../../app.ts");
const { prisma } = await import("../../client.ts");
const { tokenService } = await import("../../src/service/token.service.ts");

let server: Server;
let baseUrl: string;
let adminToken: string;
let dosenToken: string;
let stafToken: string;
let mhsToken: string;

const assertRequestIdMatch = (res: Response, body: Record<string, unknown>) => {
  const headerId = res.headers.get("x-request-id") ?? "";
  assert.match(headerId, /^[0-9a-f-]{36}$/);
  assert.equal(body.requestId, headerId);
};

const api = async (urlPath: string, init: RequestInit = {}) => {
  const res = await fetch(`${baseUrl}${urlPath}`, init);
  const text = await res.text();
  const body = (text === "" ? {} : JSON.parse(text)) as Record<string, unknown>;
  return { res, status: res.status, body };
};

const jsonReq = (method: string, data?: unknown, token?: string): RequestInit => ({
  method,
  headers: {
    ...(data !== undefined ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  },
  ...(data !== undefined ? { body: JSON.stringify(data) } : {}),
});

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (addr === null || typeof addr === "string") throw new Error("Alamat server tidak tersedia");
  baseUrl = `http://127.0.0.1:${addr.port}`;

  // Register & login nyata untuk ADMIN dan MAHASISWA (4 request auth — di bawah batas authLimiter=10)
  for (const user of [
    { nim: "240160221044", nama: "Sandika Admin", email: "admin.uas@example.com", role: "ADMIN" },
    { nim: "240160229002", nama: "Mahasiswa Uji", email: "mhs.uas@example.com", role: "MAHASISWA" },
  ]) {
    const reg = await api("/auth/register", jsonReq("POST", { ...user, password: "PasswordUas123!" }));
    assert.equal(reg.status, 201);
  }
  const loginAdmin = await api("/auth/login", jsonReq("POST", { email: "admin.uas@example.com", password: "PasswordUas123!" }));
  assert.equal(loginAdmin.status, 200);
  adminToken = loginAdmin.body.token as string;

  const loginMhs = await api("/auth/login", jsonReq("POST", { email: "mhs.uas@example.com", password: "PasswordUas123!" }));
  assert.equal(loginMhs.status, 200);
  mhsToken = loginMhs.body.token as string;

  // Token uji untuk DOSEN dan STAF menggunakan tokenService agar tidak melebihi rate limiter auth
  dosenToken = tokenService.generateAccessToken({
    sub: 101,
    nim: "198501012010",
    nama: "Dosen Uji",
    email: "dosen.uas@example.com",
    role: "DOSEN",
  }).token;

  stafToken = tokenService.generateAccessToken({
    sub: 102,
    nim: "199001012015",
    nama: "Staf Uji",
    email: "staf.uas@example.com",
    role: "STAF",
  }).token;
});

after(async () => {
  await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  await prisma.$disconnect();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

beforeEach(async () => {
  await prisma.mahasiswa.deleteMany({});
});

describe("Operational & Documentation Endpoints (UAS)", () => {
  it("GET /health mengembalikan 200 (liveness) dengan X-Request-Id", async () => {
    const { res, status, body } = await api("/health");
    assert.equal(status, 200);
    assert.equal(body.status, "hidup");
    assertRequestIdMatch(res, body);
  });

  it("GET /ready mengembalikan 200 (readiness) dengan koneksi database aktif", async () => {
    const { res, status, body } = await api("/ready");
    assert.equal(status, 200);
    assert.equal(body.status, "siap");
    assert.deepEqual(body.pemeriksaan, { konfigurasi: true, database: true });
    assertRequestIdMatch(res, body);
  });

  it("GET /openapi.json dan GET /docs tersedia dan selaras", async () => {
    const doc = await api("/openapi.json");
    assert.equal(doc.status, 200);
    assert.equal(doc.body.openapi, "3.1.0");
    assert.ok((doc.body.paths as Record<string, unknown>)["/api/mahasiswa"]);
    assert.ok((doc.body.paths as Record<string, unknown>)["/ready"]);

    const docsRes = await fetch(`${baseUrl}/docs`);
    const html = await docsRes.text();
    assert.equal(docsRes.status, 200);
    assert.match(html, /\/openapi\.json/);
  });
});

describe("Authentication & Negative Cases (UAS)", () => {
  it("GET /auth/me mengembalikan profil token valid", async () => {
    const { status, body } = await api("/auth/me", jsonReq("GET", undefined, adminToken));
    assert.equal(status, 200);
    assert.equal((body.data as { role: string }).role, "ADMIN");
  });

  it("menolak login password salah dengan 401 UNAUTHORIZED", async () => {
    const { res, status, body } = await api(
      "/auth/login",
      jsonReq("POST", { email: "admin.uas@example.com", password: "PasswordSalah!" }),
    );
    assert.equal(status, 401);
    assert.equal(body.code, "UNAUTHORIZED");
    assertRequestIdMatch(res, body);
  });

  it("menolak register duplikat dengan 409 CONFLICT", async () => {
    const { res, status, body } = await api(
      "/auth/register",
      jsonReq("POST", {
        nim: "240160221028",
        nama: "Duplikat",
        email: "admin.uas@example.com",
        password: "PasswordUas123!",
      }),
    );
    assert.equal(status, 409);
    assert.equal(body.code, "CONFLICT");
    assertRequestIdMatch(res, body);
  });

  it("menolak akses tanpa token dan token rusak dengan 401 UNAUTHORIZED", async () => {
    const noToken = await api("/api/mahasiswa");
    assert.equal(noToken.status, 401);
    assert.equal(noToken.body.code, "UNAUTHORIZED");

    const badToken = await api("/api/mahasiswa", jsonReq("GET", undefined, "token.rusak.invalid"));
    assert.equal(badToken.status, 401);
    assert.equal(badToken.body.code, "UNAUTHORIZED");
  });
});

describe("CRUD & RBAC /api/mahasiswa (UAS)", () => {
  const sampleMhs = {
    nim: "240160221055",
    nama: "Budi Santoso",
    prodi: "Sistem Informasi",
    angkatan: 2024,
  };

  it("menjalankan siklus CRUD lengkap oleh ADMIN", async () => {
    const created = await api("/api/mahasiswa", jsonReq("POST", sampleMhs, adminToken));
    assert.equal(created.status, 201);
    const id = (created.body.data as { id: number }).id;

    const list = await api("/api/mahasiswa", jsonReq("GET", undefined, mhsToken));
    assert.equal(list.status, 200);
    assert.equal(list.body.total, 1);

    const detail = await api(`/api/mahasiswa/${id}`, jsonReq("GET", undefined, mhsToken));
    assert.equal(detail.status, 200);
    assert.equal((detail.body.data as { nim: string }).nim, "240160221055");

    const updated = await api(`/api/mahasiswa/${id}`, jsonReq("PUT", { nama: "Budi Diperbarui" }, adminToken));
    assert.equal(updated.status, 200);
    assert.equal((updated.body.data as { nama: string }).nama, "Budi Diperbarui");

    const deleted = await api(`/api/mahasiswa/${id}`, jsonReq("DELETE", undefined, adminToken));
    assert.equal(deleted.status, 200);

    const notFound = await api(`/api/mahasiswa/${id}`, jsonReq("GET", undefined, adminToken));
    assert.equal(notFound.status, 404);
    assert.equal(notFound.body.code, "NOT_FOUND");
  });

  it("menerapkan RBAC dengan benar untuk DOSEN, STAF, dan MAHASISWA", async () => {
    const byDosen = await api("/api/mahasiswa", jsonReq("POST", sampleMhs, dosenToken));
    assert.equal(byDosen.status, 201);
    const id = (byDosen.body.data as { id: number }).id;

    const updateByStaf = await api(`/api/mahasiswa/${id}`, jsonReq("PUT", { prodi: "Informatika" }, stafToken));
    assert.equal(updateByStaf.status, 200);

    const delByDosen = await api(`/api/mahasiswa/${id}`, jsonReq("DELETE", undefined, dosenToken));
    assert.equal(delByDosen.status, 403);
    assert.equal(delByDosen.body.code, "FORBIDDEN");

    const delByStaf = await api(`/api/mahasiswa/${id}`, jsonReq("DELETE", undefined, stafToken));
    assert.equal(delByStaf.status, 403);
    assert.equal(delByStaf.body.code, "FORBIDDEN");

    const postByMhs = await api("/api/mahasiswa", jsonReq("POST", { ...sampleMhs, nim: "240160221077" }, mhsToken));
    assert.equal(postByMhs.status, 403);
    assert.equal(postByMhs.body.code, "FORBIDDEN");
  });

  it("menangani validasi gagal (400), id invalid (400), duplikat P2002 (409), dan tidak ada P2025 (404)", async () => {
    const badBody = await api(
      "/api/mahasiswa",
      jsonReq("POST", { nim: "123", nama: "A", prodi: "", angkatan: 1990 }, adminToken),
    );
    assert.equal(badBody.status, 400);
    assert.equal(badBody.body.code, "VALIDATION_ERROR");
    assert.ok(Array.isArray(badBody.body.details));

    const badId = await api("/api/mahasiswa/abc", jsonReq("GET", undefined, adminToken));
    assert.equal(badId.status, 400);
    assert.equal(badId.body.code, "VALIDATION_ERROR");

    await api("/api/mahasiswa", jsonReq("POST", sampleMhs, adminToken));
    const dup = await api("/api/mahasiswa", jsonReq("POST", sampleMhs, adminToken));
    assert.equal(dup.status, 409);
    assert.equal(dup.body.code, "CONFLICT");

    const missingPut = await api("/api/mahasiswa/999999", jsonReq("PUT", { nama: "Ghost" }, adminToken));
    assert.equal(missingPut.status, 404);
    assert.equal(missingPut.body.code, "NOT_FOUND");
  });

  it("menangani JSON rusak (400) dan payload > 10KB (413)", async () => {
    const broken = await api("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{json_rusak",
    });
    assert.equal(broken.status, 400);
    assert.equal(broken.body.code, "VALIDATION_ERROR");

    const huge = await api("/auth/login", jsonReq("POST", { data: "A".repeat(12 * 1024) }));
    assert.equal(huge.status, 413);
    assert.equal(huge.body.code, "VALIDATION_ERROR");
  });
});

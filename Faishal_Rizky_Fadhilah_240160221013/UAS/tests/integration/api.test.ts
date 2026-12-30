import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = process.env.JWT_SECRET ?? "uas-integration-secret-key-2026";
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? "900";

const { createApp } = await import("../../app.ts");
const { prisma } = await import("../../src/config/client.ts");

const startServer = async (): Promise<{ server: Server; baseUrl: string }> => {
  const app = createApp();
  const server = await new Promise<Server>((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  const addr = server.address() as AddressInfo;
  return { server, baseUrl: `http://127.0.0.1:${addr.port}` };
};

const stopServer = async (server: Server): Promise<void> => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
};

const RUN_TAG = `${Date.now().toString().slice(-6)}`;
const TEST_EMAIL_USER = `uas.user.${RUN_TAG}@example.com`;
const TEST_EMAIL_STAF = `uas.staf.${RUN_TAG}@example.com`;
const TEST_EMAIL_ADMIN = `uas.admin.${RUN_TAG}@example.com`;
const TEST_NIM_USER = `990101${RUN_TAG}`;
const TEST_NIM_STAF = `990102${RUN_TAG}`;
const TEST_NIM_ADMIN = `990103${RUN_TAG}`;
const TEST_MHS_NIM = `880101${RUN_TAG}`;

let server: Server;
let baseUrl = "";
let userToken = "";
let stafToken = "";
let adminToken = "";

const jsonRequest = async (urlPath: string, init: RequestInit = {}) => {
  const res = await fetch(`${baseUrl}${urlPath}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  const text = await res.text();
  const body = text ? (JSON.parse(text) as Record<string, unknown>) : null;
  return { res, body };
};

before(async () => {
  const started = await startServer();
  server = started.server;
  baseUrl = started.baseUrl;
});

after(async () => {
  await prisma.mahasiswa.deleteMany({ where: { nim: TEST_MHS_NIM } });
  await prisma.pengguna.deleteMany({
    where: { email: { in: [TEST_EMAIL_USER, TEST_EMAIL_STAF, TEST_EMAIL_ADMIN] } },
  });
  await stopServer(server);
  await prisma.$disconnect();
});

test("GET /health dan GET /ready mengembalikan 200 dengan header keamanan dan X-Request-Id", async () => {
  const health = await jsonRequest("/health");
  assert.equal(health.res.status, 200);
  assert.equal(health.body?.status, "ok");
  assert.ok(health.res.headers.get("x-request-id"));
  assert.equal(health.res.headers.get("x-content-type-options"), "nosniff");
  assert.equal(health.res.headers.get("x-powered-by"), null);

  const ready = await jsonRequest("/ready");
  assert.equal(ready.res.status, 200);
  assert.equal(ready.body?.database, "ok");
});

test("POST /api/auth/register memvalidasi input, mencegah duplikat, dan tidak membocorkan passwordHash", async () => {
  const invalid = await jsonRequest("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ nama: "", email: "invalid", nim: "123", password: "123" }),
  });
  assert.equal(invalid.res.status, 400);
  assert.equal(invalid.body?.code, "VALIDATION_ERROR");
  assert.ok(invalid.body?.requestId);

  for (const acc of [
    { nama: "User Uji", email: TEST_EMAIL_USER, nim: TEST_NIM_USER, role: "user" },
    { nama: "Staf Uji", email: TEST_EMAIL_STAF, nim: TEST_NIM_STAF, role: "staf" },
    { nama: "Admin Uji", email: TEST_EMAIL_ADMIN, nim: TEST_NIM_ADMIN, role: "admin" },
  ]) {
    const created = await jsonRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ ...acc, password: "Password123!" }),
    });
    assert.equal(created.res.status, 201);
    const data = created.body?.data as Record<string, unknown>;
    assert.equal("password" in data, false);
    assert.equal("passwordHash" in data, false);
  }

  const dup = await jsonRequest("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({
      nama: "Duplikat",
      email: TEST_EMAIL_USER,
      nim: "990199999999",
      password: "Password123!",
    }),
  });
  assert.equal(dup.res.status, 409);
  assert.equal(dup.body?.code, "CONFLICT");
});

test("POST /api/auth/login menolak kredensial salah dengan pesan generik dan menerbitkan JWT jika valid", async () => {
  const wrongPass = await jsonRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: TEST_EMAIL_USER, password: "SalahPassword" }),
  });
  const unknownEmail = await jsonRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: `unknown.${RUN_TAG}@example.com`, password: "Password123!" }),
  });
  assert.equal(wrongPass.res.status, 401);
  assert.equal(unknownEmail.res.status, 401);
  assert.equal(wrongPass.body?.message, unknownEmail.body?.message);

  const loginUser = await jsonRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: TEST_EMAIL_USER, password: "Password123!" }),
  });
  const loginStaf = await jsonRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: TEST_EMAIL_STAF, password: "Password123!" }),
  });
  const loginAdmin = await jsonRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: TEST_EMAIL_ADMIN, password: "Password123!" }),
  });

  assert.equal(loginUser.res.status, 200);
  userToken = (loginUser.body?.data as { accessToken: string }).accessToken;
  stafToken = (loginStaf.body?.data as { accessToken: string }).accessToken;
  adminToken = (loginAdmin.body?.data as { accessToken: string }).accessToken;
  assert.ok(userToken && stafToken && adminToken);
});

test("RBAC & CRUD /api/mahasiswa berjalan benar termasuk persistensi lintas restart server", async () => {
  const unauth = await jsonRequest("/api/mahasiswa");
  assert.equal(unauth.res.status, 401);

  const userCreate = await jsonRequest("/api/mahasiswa", {
    method: "POST",
    headers: { Authorization: `Bearer ${userToken}` },
    body: JSON.stringify({
      nim: TEST_MHS_NIM,
      nama: "Ditolak Role User",
      prodi: "Informatika",
      angkatan: 2024,
    }),
  });
  assert.equal(userCreate.res.status, 403);

  const stafCreate = await jsonRequest("/api/mahasiswa", {
    method: "POST",
    headers: { Authorization: `Bearer ${stafToken}` },
    body: JSON.stringify({
      nim: TEST_MHS_NIM,
      nama: "Mahasiswa Persistensi",
      prodi: "Informatika",
      angkatan: 2024,
    }),
  });
  assert.equal(stafCreate.res.status, 201);

  // Restart server untuk membuktikan data benar-benar tersimpan di SQLite
  await stopServer(server);
  const restarted = await startServer();
  server = restarted.server;
  baseUrl = restarted.baseUrl;

  const afterRestart = await jsonRequest(`/api/mahasiswa/${TEST_MHS_NIM}`, {
    headers: { Authorization: `Bearer ${userToken}` },
  });
  assert.equal(afterRestart.res.status, 200);
  assert.equal((afterRestart.body?.data as { nama: string }).nama, "Mahasiswa Persistensi");

  const stafUpdate = await jsonRequest(`/api/mahasiswa/${TEST_MHS_NIM}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${stafToken}` },
    body: JSON.stringify({ prodi: "Sistem Informasi" }),
  });
  assert.equal(stafUpdate.res.status, 200);
  assert.equal((stafUpdate.body?.data as { prodi: string }).prodi, "Sistem Informasi");

  const stafDelete = await jsonRequest(`/api/mahasiswa/${TEST_MHS_NIM}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${stafToken}` },
  });
  assert.equal(stafDelete.res.status, 403);

  const adminDelete = await jsonRequest(`/api/mahasiswa/${TEST_MHS_NIM}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(adminDelete.res.status, 204);

  const missing = await jsonRequest(`/api/mahasiswa/${TEST_MHS_NIM}`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(missing.res.status, 404);
  assert.equal(missing.body?.code, "NOT_FOUND");
});

test("Route tidak dikenal mengembalikan 404 dengan format error konsisten dan requestId", async () => {
  const res = await jsonRequest("/api/tidak-ada");
  assert.equal(res.res.status, 404);
  assert.equal(res.body?.success, false);
  assert.equal(res.body?.code, "NOT_FOUND");
  assert.ok(res.body?.requestId);
});

import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";

// Configure test env BEFORE importing app/prisma
process.env["NODE_ENV"] = "test";
process.env["JWT_SECRET"] = "integration-test-secret-minimal-32-bytes-panjang-2026";
process.env["JWT_EXPIRES_IN"] = "15m";
process.env["LOG_LEVEL"] = "silent";
process.env["CORS_ORIGIN"] = "http://localhost:3000";
process.env["RATE_LIMIT_MAX"] = "500";
process.env["AUTH_RATE_LIMIT_MAX"] = "500";

const { createApp } = await import("../../src/app.ts");
const { prisma } = await import("../../src/config/prisma.ts");
const { hashPassword } = await import("../../src/services/auth.service.ts");

let server: Server;
let baseUrl = "";

let adminToken = "";
let dosenToken = "";
let dosen2Token = "";
let mahasiswaToken = "";
let mahasiswa2Token = "";
let mahasiswaId = 0;
let sesiOpenId = 0;
let sesiDraftId = 0;
let sesiClosedId = 0;
let absensiId = 0;

const RUN_TAG = `${Date.now()}`;

async function api(path: string, init: RequestInit = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });
  const text = await res.text();
  const body = text ? (JSON.parse(text) as Record<string, any>) : null;
  return { res, body };
}

before(async () => {
  const app = createApp();
  server = await new Promise<Server>((resolve, reject) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
    s.once("error", reject);
  });
  const addr = server.address();
  assert.ok(addr && typeof addr !== "string");
  baseUrl = `http://127.0.0.1:${addr.port}`;

  // Create ADMIN, DOSEN, and DOSEN2 directly in isolated test DB
  const pwHash = await hashPassword("PasswordTest123!");
  await prisma.user.create({
    data: { nama: "Admin Test", email: `admin-${RUN_TAG}@test.local`, nim: null, passwordHash: pwHash, role: "ADMIN" },
  });
  await prisma.user.create({
    data: { nama: "Dosen Test", email: `dosen-${RUN_TAG}@test.local`, nim: null, passwordHash: pwHash, role: "DOSEN" },
  });
  await prisma.user.create({
    data: { nama: "Dosen 2 Test", email: `dosen2-${RUN_TAG}@test.local`, nim: null, passwordHash: pwHash, role: "DOSEN" },
  });
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
  await prisma.$disconnect();
});

test("1. /health, /ready, /openapi.json, /docs berfungsi", async () => {
  const h = await api("/health");
  assert.equal(h.res.status, 200);
  assert.equal(h.body?.status, "ok");

  const rd = await api("/ready");
  assert.equal(rd.res.status, 200);
  assert.equal(rd.body?.status, "ready");

  const oa = await api("/openapi.json");
  assert.equal(oa.res.status, 200);
  assert.equal(oa.body?.openapi, "3.1.0");

  const docs = await fetch(`${baseUrl}/docs`);
  assert.equal(docs.status, 200);
});

test("2. Registrasi publik membuat MAHASISWA, menolak role & duplikat", async () => {
  const badRole = await api("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({
      nama: "Hacker",
      email: `hack-${RUN_TAG}@test.local`,
      nim: `99${RUN_TAG.slice(-8)}`,
      password: "PasswordTest123!",
      role: "ADMIN",
    }),
  });
  assert.equal(badRole.res.status, 400);
  assert.equal(badRole.body?.code, "VALIDATION_ERROR");
  assert.ok(badRole.body?.requestId);

  const nim1 = `2401${RUN_TAG.slice(-8)}`;
  const reg1 = await api("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({
      nama: "Mahasiswa Satu",
      email: `mhs1-${RUN_TAG}@test.local`,
      nim: nim1,
      password: "PasswordTest123!",
    }),
  });
  assert.equal(reg1.res.status, 201);
  assert.equal(reg1.body?.data.role, "MAHASISWA");
  assert.equal(reg1.body?.data.passwordHash, undefined);
  mahasiswaId = reg1.body?.data.id;

  const regDup = await api("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({
      nama: "Mahasiswa Duplikat",
      email: `mhs1-${RUN_TAG}@test.local`,
      nim: `2409${RUN_TAG.slice(-8)}`,
      password: "PasswordTest123!",
    }),
  });
  assert.equal(regDup.res.status, 409);
  assert.equal(regDup.body?.code, "CONFLICT");

  const reg2 = await api("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({
      nama: "Mahasiswa Dua",
      email: `mhs2-${RUN_TAG}@test.local`,
      nim: `2402${RUN_TAG.slice(-8)}`,
      password: "PasswordTest123!",
    }),
  });
  assert.equal(reg2.res.status, 201);
});

test("3. Login JWT untuk ADMIN, DOSEN, DOSEN2, MAHASISWA & tolak password salah", async () => {
  const wrong = await api("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: `mhs1-${RUN_TAG}@test.local`, password: "Salah" }),
  });
  assert.equal(wrong.res.status, 401);
  assert.equal(wrong.body?.code, "UNAUTHORIZED");

  const a = await api("/api/auth/login", { method: "POST", body: JSON.stringify({ email: `admin-${RUN_TAG}@test.local`, password: "PasswordTest123!" }) });
  assert.equal(a.res.status, 200);
  adminToken = a.body?.data.token;

  const d1 = await api("/api/auth/login", { method: "POST", body: JSON.stringify({ email: `dosen-${RUN_TAG}@test.local`, password: "PasswordTest123!" }) });
  assert.equal(d1.res.status, 200);
  dosenToken = d1.body?.data.token;

  const d2 = await api("/api/auth/login", { method: "POST", body: JSON.stringify({ email: `dosen2-${RUN_TAG}@test.local`, password: "PasswordTest123!" }) });
  assert.equal(d2.res.status, 200);
  dosen2Token = d2.body?.data.token;

  const m1 = await api("/api/auth/login", { method: "POST", body: JSON.stringify({ email: `mhs1-${RUN_TAG}@test.local`, password: "PasswordTest123!" }) });
  assert.equal(m1.res.status, 200);
  mahasiswaToken = m1.body?.data.token;

  const m2 = await api("/api/auth/login", { method: "POST", body: JSON.stringify({ email: `mhs2-${RUN_TAG}@test.local`, password: "PasswordTest123!" }) });
  assert.equal(m2.res.status, 200);
  mahasiswa2Token = m2.body?.data.token;

  const me = await api("/api/auth/me", { headers: { Authorization: `Bearer ${mahasiswaToken}` } });
  assert.equal(me.res.status, 200);
  assert.equal(me.body?.data.id, mahasiswaId);
});

test("4. RBAC pengguna dan mahasiswa", async () => {
  const noAuth = await api("/api/users");
  assert.equal(noAuth.res.status, 401);

  const mhsUsers = await api("/api/users", { headers: { Authorization: `Bearer ${mahasiswaToken}` } });
  assert.equal(mhsUsers.res.status, 403);
  assert.equal(mhsUsers.body?.code, "FORBIDDEN");

  const dosenUsers = await api("/api/users", { headers: { Authorization: `Bearer ${dosenToken}` } });
  assert.equal(dosenUsers.res.status, 403);

  const adminUsers = await api("/api/users", { headers: { Authorization: `Bearer ${adminToken}` } });
  assert.equal(adminUsers.res.status, 200);

  const dosenMhs = await api("/api/mahasiswa", { headers: { Authorization: `Bearer ${dosenToken}` } });
  assert.equal(dosenMhs.res.status, 200);

  const mhsMhs = await api("/api/mahasiswa", { headers: { Authorization: `Bearer ${mahasiswaToken}` } });
  assert.equal(mhsMhs.res.status, 403);
});

test("5. Sesi Absensi: DOSEN membuat sesi, kepemilikan ditegakkan", async () => {
  const now = Date.now();
  const sOpen = await api("/api/sesi", {
    method: "POST",
    headers: { Authorization: `Bearer ${dosenToken}` },
    body: JSON.stringify({
      judul: "Pertemuan 16 OPEN",
      tanggal: new Date(now).toISOString(),
      waktuMulai: new Date(now - 60_000).toISOString(),
      waktuSelesai: new Date(now + 3_600_000).toISOString(),
      status: "OPEN",
    }),
  });
  assert.equal(sOpen.res.status, 201);
  sesiOpenId = sOpen.body?.data.id;

  const sClosed = await api("/api/sesi", {
    method: "POST",
    headers: { Authorization: `Bearer ${dosenToken}` },
    body: JSON.stringify({
      judul: "Pertemuan 16 CLOSED",
      tanggal: new Date(now).toISOString(),
      waktuMulai: new Date(now - 60_000).toISOString(),
      waktuSelesai: new Date(now + 3_600_000).toISOString(),
      status: "CLOSED",
    }),
  });
  assert.equal(sClosed.res.status, 201);
  sesiClosedId = sClosed.body?.data.id;

  const sDraft = await api("/api/sesi", {
    method: "POST",
    headers: { Authorization: `Bearer ${dosenToken}` },
    body: JSON.stringify({
      judul: "Pertemuan 16 DRAFT",
      tanggal: new Date(now).toISOString(),
      waktuMulai: new Date(now - 60_000).toISOString(),
      waktuSelesai: new Date(now + 3_600_000).toISOString(),
      status: "DRAFT",
    }),
  });
  assert.equal(sDraft.res.status, 201);
  sesiDraftId = sDraft.body?.data.id;

  // Dosen 2 tidak boleh mengubah sesi milik Dosen 1
  const crossEdit = await api(`/api/sesi/${sesiOpenId}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${dosen2Token}` },
    body: JSON.stringify({ status: "CLOSED" }),
  });
  assert.equal(crossEdit.res.status, 403);
  assert.equal(crossEdit.body?.code, "FORBIDDEN");

  // Mahasiswa tidak boleh membuat sesi
  const mhsCreate = await api("/api/sesi", {
    method: "POST",
    headers: { Authorization: `Bearer ${mahasiswaToken}` },
    body: JSON.stringify({
      judul: "Sesi Palsu",
      tanggal: new Date(now).toISOString(),
      waktuMulai: new Date(now - 60_000).toISOString(),
      waktuSelesai: new Date(now + 3_600_000).toISOString(),
      status: "OPEN",
    }),
  });
  assert.equal(mhsCreate.res.status, 403);
});

test("6. Absensi: MAHASISWA mencatat sendiri, cegah duplikasi (409), DRAFT/CLOSED, dan penyamaran", async () => {
  // Sesi DRAFT ditolak 409 dan tidak membuat data absensi
  const draftTry = await api("/api/absensi", {
    method: "POST",
    headers: { Authorization: `Bearer ${mahasiswaToken}`, "x-request-id": "uas-draft-check" },
    body: JSON.stringify({ sesiAbsensiId: sesiDraftId, status: "HADIR" }),
  });
  assert.equal(draftTry.res.status, 409);
  assert.equal(draftTry.body?.code, "CONFLICT");
  assert.equal(draftTry.body?.requestId, "uas-draft-check");
  const draftRows = await prisma.absensi.findMany({ where: { sesiAbsensiId: sesiDraftId } });
  assert.equal(draftRows.length, 0);

  // Sesi CLOSED ditolak 409
  const closedTry = await api("/api/absensi", {
    method: "POST",
    headers: { Authorization: `Bearer ${mahasiswaToken}` },
    body: JSON.stringify({ sesiAbsensiId: sesiClosedId, status: "HADIR" }),
  });
  assert.equal(closedTry.res.status, 409);

  // Penyamaran userId ditolak 400
  const spoofTry = await api("/api/absensi", {
    method: "POST",
    headers: { Authorization: `Bearer ${mahasiswaToken}` },
    body: JSON.stringify({ sesiAbsensiId: sesiOpenId, userId: 999, status: "HADIR" }),
  });
  assert.equal(spoofTry.res.status, 400);

  // Berhasil mencatat
  const ok = await api("/api/absensi", {
    method: "POST",
    headers: { Authorization: `Bearer ${mahasiswaToken}` },
    body: JSON.stringify({ sesiAbsensiId: sesiOpenId, status: "HADIR", keterangan: "Hadir tepat waktu" }),
  });
  assert.equal(ok.res.status, 201);
  absensiId = ok.body?.data.id;

  // Duplikasi pada sesi sama ditolak 409 (unique constraint)
  const dup = await api("/api/absensi", {
    method: "POST",
    headers: { Authorization: `Bearer ${mahasiswaToken}` },
    body: JSON.stringify({ sesiAbsensiId: sesiOpenId, status: "HADIR" }),
  });
  assert.equal(dup.res.status, 409);
  assert.equal(dup.body?.code, "CONFLICT");

  // Mahasiswa 2 tidak boleh membaca absensi Mahasiswa 1
  const crossRead = await api(`/api/absensi/${absensiId}`, {
    headers: { Authorization: `Bearer ${mahasiswa2Token}` },
  });
  assert.equal(crossRead.res.status, 403);

  // Mahasiswa tidak boleh mengubah absensi sendiri
  const selfPatch = await api(`/api/absensi/${absensiId}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${mahasiswaToken}` },
    body: JSON.stringify({ status: "IZIN" }),
  });
  assert.equal(selfPatch.res.status, 403);

  // DOSEN pemilik sesi boleh mengubah status absensi
  const dosenPatch = await api(`/api/absensi/${absensiId}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${dosenToken}` },
    body: JSON.stringify({ status: "IZIN", keterangan: "Surat izin diterima" }),
  });
  assert.equal(dosenPatch.res.status, 200);
  assert.equal(dosenPatch.body?.data.status, "IZIN");

  // DOSEN tidak boleh menghapus absensi (hanya ADMIN)
  const dosenDel = await api(`/api/absensi/${absensiId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${dosenToken}` },
  });
  assert.equal(dosenDel.res.status, 403);

  // ADMIN boleh menghapus absensi -> 204
  const adminDel = await api(`/api/absensi/${absensiId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(adminDel.res.status, 204);

  // Setelah dihapus -> 404 dengan requestId
  const afterDel = await api(`/api/absensi/${absensiId}`, {
    headers: { Authorization: `Bearer ${adminToken}`, "x-request-id": "uas-del-check" },
  });
  assert.equal(afterDel.res.status, 404);
  assert.equal(afterDel.body?.code, "NOT_FOUND");
  assert.equal(afterDel.body?.requestId, "uas-del-check");
});

test("7. Token JWT kedaluwarsa ditolak HTTP 401 dengan format konsisten dan requestId", async () => {
  const { signAccessToken } = await import("../../src/services/token.service.ts");
  const expiredToken = signAccessToken(mahasiswaId, "MAHASISWA", "-5s");
  const resp = await api("/api/auth/me", {
    headers: { Authorization: `Bearer ${expiredToken}`, "x-request-id": "uas-expired-jwt" },
  });
  assert.equal(resp.res.status, 401);
  assert.equal(resp.body?.success, false);
  assert.equal(resp.body?.code, "UNAUTHORIZED");
  assert.equal(resp.body?.requestId, "uas-expired-jwt");
  assert.equal(resp.res.headers.get("x-request-id"), "uas-expired-jwt");
});

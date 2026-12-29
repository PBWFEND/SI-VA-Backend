import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, beforeEach, describe, it } from "node:test";
import {
  assertRequestIdContract,
  disconnectTestDatabase,
  getTestAuthHeaders,
  resetTestDatabase,
  startTestServer,
  stopTestServer,
} from "../helpers.ts";

describe("Integration Test — Authentication, JWT, RBAC, dan Anti-Spoofing", () => {
  let server: Server;
  let baseUrl = "";

  before(async () => {
    const handle = await startTestServer();
    server = handle.server;
    baseUrl = handle.baseUrl;
  });

  beforeEach(async () => {
    await resetTestDatabase();
  });

  after(async () => {
    await stopTestServer(server);
    await disconnectTestDatabase();
  });

  it("POST /api/auth/register selalu menetapkan role MAHASISWA walau client mengirim role ADMIN", async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "240160221099",
        nama: "Mahasiswa Uji",
        email: "uji@si-va.local",
        password: "PasswordAman123!",
        role: "ADMIN",
      }),
    });

    assert.equal(res.status, 201);
    const body = (await res.json()) as {
      success: boolean;
      data: { role: string; passwordHash?: string; password?: string };
    };
    assertRequestIdContract(res);
    assert.equal(body.success, true);
    assert.equal(body.data.role, "MAHASISWA");
    assert.equal(body.data.passwordHash, undefined);
    assert.equal(body.data.password, undefined);
  });

  it("POST /api/auth/register menolak duplikasi email dengan HTTP 409 CONFLICT", async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "240160221077",
        nama: "Duplikat Email",
        email: "della@si-va.local",
        password: "PasswordAman123!",
      }),
    });
    assert.equal(res.status, 409);
    const body = (await res.json()) as { code: string; requestId?: string };
    assertRequestIdContract(res, body);
    assert.equal(body.code, "CONFLICT");
  });

  it("POST /api/auth/login berhasil menerbitkan JWT dan GET /api/auth/me mengembalikan profil aman", async () => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "della@si-va.local",
        password: "Mahasiswa123!",
      }),
    });
    assert.equal(loginRes.status, 200);
    const loginBody = (await loginRes.json()) as {
      data: { token: string; tokenType: string; user: { role: string; passwordHash?: string } };
    };
    assert.equal(loginBody.data.tokenType, "Bearer");
    assert.equal(loginBody.data.user.role, "MAHASISWA");
    assert.equal(loginBody.data.user.passwordHash, undefined);

    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${loginBody.data.token}` },
    });
    assert.equal(meRes.status, 200);
    const meBody = (await meRes.json()) as { data: { email: string; passwordHash?: string } };
    assert.equal(meBody.data.email, "della@si-va.local");
    assert.equal(meBody.data.passwordHash, undefined);
  });

  it("POST /api/auth/login menolak password salah dengan HTTP 401 UNAUTHORIZED", async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "della@si-va.local",
        password: "PasswordSalah!",
      }),
    });
    assert.equal(res.status, 401);
    const body = (await res.json()) as { code: string; requestId?: string };
    assertRequestIdContract(res, body);
    assert.equal(body.code, "UNAUTHORIZED");
  });

  it("Endpoint /api/absensi menolak request tanpa token atau token palsu dengan HTTP 401", async () => {
    const noToken = await fetch(`${baseUrl}/api/absensi`);
    assert.equal(noToken.status, 401);
    const noTokenBody = (await noToken.json()) as { code: string; requestId?: string };
    assertRequestIdContract(noToken, noTokenBody);
    assert.equal(noTokenBody.code, "UNAUTHORIZED");

    const badToken = await fetch(`${baseUrl}/api/absensi`, {
      headers: { Authorization: "Bearer token.tidak.valid" },
    });
    assert.equal(badToken.status, 401);
  });

  it("RBAC & Anti-Spoofing: MAHASISWA hanya melihat/mencatat miliknya dan ditolak PATCH/DELETE (403)", async () => {
    const mhsHeaders = getTestAuthHeaders("MAHASISWA");

    // GET list hanya mengembalikan absensi milik NIM 240160221008 (id 1)
    const listRes = await fetch(`${baseUrl}/api/absensi`, { headers: mhsHeaders });
    assert.equal(listRes.status, 200);
    const listBody = (await listRes.json()) as { data: Array<{ id: number; anggota: { nim: string } }> };
    assert.equal(listBody.data.length, 1);
    assert.equal(listBody.data[0]?.anggota.nim, "240160221008");

    // GET detail milik mahasiswa lain (id 2 -> NIM 240160221022) ditolak 403
    const idorRes = await fetch(`${baseUrl}/api/absensi/2`, { headers: mhsHeaders });
    assert.equal(idorRes.status, 403);
    const idorBody = (await idorRes.json()) as { code: string; requestId?: string };
    assertRequestIdContract(idorRes, idorBody);
    assert.equal(idorBody.code, "FORBIDDEN");

    // POST atas nama anggotaId 2 (NIM orang lain) ditolak 403
    const spoofRes = await fetch(`${baseUrl}/api/absensi`, {
      method: "POST",
      headers: { ...mhsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({
        anggotaId: 2,
        tanggal: "2026-12-29T00:00:00.000Z",
        status: "Hadir",
      }),
    });
    assert.equal(spoofRes.status, 403);

    // PATCH & DELETE oleh MAHASISWA ditolak 403
    const patchRes = await fetch(`${baseUrl}/api/absensi/1`, {
      method: "PATCH",
      headers: { ...mhsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Sakit" }),
    });
    assert.equal(patchRes.status, 403);

    const delRes = await fetch(`${baseUrl}/api/absensi/1`, {
      method: "DELETE",
      headers: mhsHeaders,
    });
    assert.equal(delRes.status, 403);
  });
});

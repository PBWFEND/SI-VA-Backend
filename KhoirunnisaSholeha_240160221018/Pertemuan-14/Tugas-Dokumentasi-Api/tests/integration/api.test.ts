import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import { getPrisma } from "../../src/db.ts";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema } from "../../src/docs/skema.ts";
import {
  type KonteksTest,
  kirimJson,
  mulaiServerTest,
  resetDatabaseTest,
  siapkanTestEnv,
  tutupTestEnv,
} from "../helpers.ts";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const buatUserDanLogin = async (
  baseUrl: string,
  data: { nama: string; email: string; nim?: string; password: string; role?: "admin" | "pengurus" | "anggota" },
): Promise<{ id: number; token: string }> => {
  const reg = await kirimJson(baseUrl, "/auth/register", {
    method: "POST",
    body: {
      nama: data.nama,
      email: data.email,
      ...(data.nim !== undefined ? { nim: data.nim } : {}),
      password: data.password,
    },
  });
  assert.equal(reg.status, 201);
  const regData = reg.body?.data as { id: number };

  if (data.role !== undefined && data.role !== "anggota") {
    // Provisioning role terpercaya hanya lewat DB (tidak melalui endpoint publik).
    await getPrisma().pengguna.update({
      where: { id: regData.id },
      data: { role: data.role },
    });
  }

  const login = await kirimJson(baseUrl, "/auth/login", {
    method: "POST",
    body: { email: data.email, password: data.password },
  });
  assert.equal(login.status, 200);
  const loginData = login.body?.data as { token: string };
  return { id: regData.id, token: loginData.token };
};

describe("Integrasi REST API Sistem Informasi Absensi Organisasi", () => {
  let ctx: KonteksTest;

  before(async () => {
    ctx = siapkanTestEnv();
    await mulaiServerTest(ctx);
  });

  beforeEach(() => {
    resetDatabaseTest(ctx.dbPath);
  });

  after(async () => {
    await tutupTestEnv(ctx);
  });

  it("GET /api/health, /openapi.json, dan /docs mengembalikan 200 dengan header keamanan dan X-Request-Id", async () => {
    const res = await kirimJson(ctx.baseUrl, "/api/health", {
      headers: { Origin: "http://localhost:5173" },
    });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("x-frame-options"), "DENY");
    assert.equal(res.headers.get("access-control-allow-origin"), "http://localhost:5173");
    assert.equal(res.headers.get("x-powered-by"), null);

    const headerId = res.headers.get("x-request-id") ?? "";
    assert.match(headerId, UUID_REGEX);
    assert.equal(res.body?.requestId, headerId);

    // Origin tidak terdaftar tidak mendapat header Allow-Origin
    const evil = await kirimJson(ctx.baseUrl, "/api/health", {
      headers: { Origin: "https://evil.test" },
    });
    assert.equal(evil.headers.get("access-control-allow-origin"), null);

    const specRes = await kirimJson(ctx.baseUrl, "/openapi.json");
    assert.equal(specRes.status, 200);
    assert.equal(specRes.body?.openapi, "3.1.0");

    const docsRes = await fetch(`${ctx.baseUrl}/docs`);
    assert.equal(docsRes.status, 200);
    assert.match(docsRes.headers.get("content-type") ?? "", /text\/html/);
  });

  it("POST /auth/register dan /auth/login menjaga kerahasiaan password dan menolak duplikat/role", async () => {
    const reg = await kirimJson(ctx.baseUrl, "/auth/register", {
      method: "POST",
      body: {
        nama: "Khoirunnisa Sholeha",
        email: "khoirunnisa@organisasi.test",
        nim: "240160221018",
        password: "password-aman-123",
      },
    });
    assert.equal(reg.status, 201);
    const userData = reg.body?.data as Record<string, unknown>;
    assert.equal(userData.role, "anggota");
    assert.equal(userData.password, undefined);
    assert.equal(userData.passwordHash, undefined);

    // Verifikasi di DB bukan plaintext
    const inDb = await getPrisma().pengguna.findUnique({ where: { email: "khoirunnisa@organisasi.test" } });
    assert.ok(inDb !== null);
    assert.ok(inDb.passwordHash.startsWith("scrypt$"));
    assert.notEqual(inDb.passwordHash, "password-aman-123");

    // Duplikat email -> 409 CONFLICT
    const dup = await kirimJson(ctx.baseUrl, "/auth/register", {
      method: "POST",
      body: { nama: "Duplikat", email: "khoirunnisa@organisasi.test", password: "password-aman-123" },
    });
    assert.equal(dup.status, 409);
    assert.equal(dup.body?.code, "CONFLICT");

    // Registrasi dengan field role -> 400
    const roleTry = await kirimJson(ctx.baseUrl, "/auth/register", {
      method: "POST",
      body: { nama: "Hack", email: "hack@organisasi.test", password: "password-aman-123", role: "admin" },
    });
    assert.equal(roleTry.status, 400);
    assert.equal(roleTry.body?.code, "VALIDATION_ERROR");

    // Login salah password & email tak terdaftar memberi pesan umum identik
    const wrongPw = await kirimJson(ctx.baseUrl, "/auth/login", {
      method: "POST",
      body: { email: "khoirunnisa@organisasi.test", password: "salah-password" },
    });
    const wrongEmail = await kirimJson(ctx.baseUrl, "/auth/login", {
      method: "POST",
      body: { email: "tidakada@organisasi.test", password: "salah-password" },
    });
    assert.equal(wrongPw.status, 401);
    assert.equal(wrongEmail.status, 401);
    assert.equal(wrongPw.body?.message, wrongEmail.body?.message);
  });

  it("RBAC: menolak tanpa token (401) dan role tidak berhak (403)", async () => {
    const noToken = await kirimJson(ctx.baseUrl, "/anggota");
    assert.equal(noToken.status, 401);
    assert.equal(noToken.body?.code, "UNAUTHORIZED");

    const badToken = await kirimJson(ctx.baseUrl, "/auth/me", { token: "bukan.token.jwt" });
    assert.equal(badToken.status, 401);

    const anggota = await buatUserDanLogin(ctx.baseUrl, {
      nama: "Anggota Biasa",
      email: "anggota@organisasi.test",
      password: "password-123",
      role: "anggota",
    });

    const me = await kirimJson(ctx.baseUrl, "/auth/me", { token: anggota.token });
    assert.equal(me.status, 200);

    const forbiddenPost = await kirimJson(ctx.baseUrl, "/anggota", {
      method: "POST",
      token: anggota.token,
      body: { id_anggota: "AGT001", nama: "Test", nim: "240160221018", jabatan: "Ketua" },
    });
    assert.equal(forbiddenPost.status, 403);
    assert.equal(forbiddenPost.body?.code, "FORBIDDEN");

    const forbiddenUsers = await kirimJson(ctx.baseUrl, "/pengguna", { token: anggota.token });
    assert.equal(forbiddenUsers.status, 403);
  });

  it("alur CRUD lengkap Anggota & Absensi, rekap, relasi P2003, dan kontrak OpenAPI", async () => {
    const admin = await buatUserDanLogin(ctx.baseUrl, {
      nama: "Admin",
      email: "admin@organisasi.test",
      password: "password-admin",
      role: "admin",
    });
    const pengurus = await buatUserDanLogin(ctx.baseUrl, {
      nama: "Pengurus",
      email: "pengurus@organisasi.test",
      password: "password-pengurus",
      role: "pengurus",
    });

    // Admin melihat daftar pengguna
    const listUsers = await kirimJson(ctx.baseUrl, "/pengguna", { token: admin.token });
    assert.equal(listUsers.status, 200);
    assert.equal(
      cocokSkema(
        { $ref: "#/components/schemas/ResponsDaftarPengguna" },
        listUsers.body,
        dokumenOpenAPI.components.schemas,
      ),
      true,
    );

    // Pengurus menambah anggota
    const createAgt = await kirimJson(ctx.baseUrl, "/anggota", {
      method: "POST",
      token: pengurus.token,
      body: { id_anggota: "AGT001", nama: "Khoirunnisa Sholeha", nim: "240160221018", jabatan: "Sekretaris" },
    });
    assert.equal(createAgt.status, 201);
    assert.equal(
      cocokSkema(
        { $ref: "#/components/schemas/ResponsAnggota" },
        createAgt.body,
        dokumenOpenAPI.components.schemas,
      ),
      true,
    );

    // Pengurus mencatat absensi (Hadir dan Izin)
    const abs1 = await kirimJson(ctx.baseUrl, "/absensi", {
      method: "POST",
      token: pengurus.token,
      body: {
        id_absensi: "ABS001",
        id_anggota: "AGT001",
        kegiatan: "Rapat Pembahasan LDKM",
        tanggal: "2026-12-10",
        status: "Hadir",
        keterangan: "Tepat waktu",
      },
    });
    assert.equal(abs1.status, 201);
    assert.equal(
      cocokSkema(
        { $ref: "#/components/schemas/ResponsAbsensi" },
        abs1.body,
        dokumenOpenAPI.components.schemas,
      ),
      true,
    );

    const abs2 = await kirimJson(ctx.baseUrl, "/absensi", {
      method: "POST",
      token: pengurus.token,
      body: {
        id_absensi: "ABS002",
        id_anggota: "AGT001",
        kegiatan: "Evaluasi Proker",
        tanggal: "2026-12-15",
        status: "Izin",
      },
    });
    assert.equal(abs2.status, 201);

    // Filter SQL injection attempt diproses aman sebagai parameter ORM
    const sqli = await kirimJson(ctx.baseUrl, "/absensi?kegiatan=%27%20OR%20%271%27%3D%271", {
      token: pengurus.token,
    });
    assert.equal(sqli.status, 200);
    assert.equal((sqli.body?.data as unknown[]).length, 0);

    // Rekap statistik kehadiran
    const rekap = await kirimJson(ctx.baseUrl, "/absensi/rekap?id_anggota=AGT001", {
      token: pengurus.token,
    });
    assert.equal(rekap.status, 200);
    assert.deepEqual(rekap.body?.data, {
      id_anggota: "AGT001",
      total: 2,
      hadir: 1,
      izin: 1,
      sakit: 0,
      persentaseHadir: 50,
    });

    // Pengurus tidak boleh menghapus anggota (hanya admin)
    const delForbidden = await kirimJson(ctx.baseUrl, "/anggota/AGT001", {
      method: "DELETE",
      token: pengurus.token,
    });
    assert.equal(delForbidden.status, 403);

    // Admin gagal menghapus anggota yang masih punya absensi -> 409 CONFLICT
    const delConflict = await kirimJson(ctx.baseUrl, "/anggota/AGT001", {
      method: "DELETE",
      token: admin.token,
    });
    assert.equal(delConflict.status, 409);
    assert.equal(delConflict.body?.code, "CONFLICT");

    // Admin menghapus absensi terlebih dahulu, lalu menghapus anggota -> 204
    assert.equal(
      (await kirimJson(ctx.baseUrl, "/absensi/ABS001", { method: "DELETE", token: admin.token })).status,
      204,
    );
    assert.equal(
      (await kirimJson(ctx.baseUrl, "/absensi/ABS002", { method: "DELETE", token: admin.token })).status,
      204,
    );
    assert.equal(
      (await kirimJson(ctx.baseUrl, "/anggota/AGT001", { method: "DELETE", token: admin.token })).status,
      204,
    );
    const afterDel = await kirimJson(ctx.baseUrl, "/anggota/AGT001", { token: admin.token });
    assert.equal(afterDel.status, 404);
    assert.equal(afterDel.body?.code, "NOT_FOUND");
  });

  it("menangani JSON rusak (400), body > 100kb (413), dan route tidak ada (404)", async () => {
    const broken = await kirimJson(ctx.baseUrl, "/auth/login", {
      method: "POST",
      rawBody: "{broken-json",
    });
    assert.equal(broken.status, 400);
    assert.equal(broken.body?.code, "VALIDATION_ERROR");

    const huge = await kirimJson(ctx.baseUrl, "/auth/login", {
      method: "POST",
      rawBody: JSON.stringify({ email: "a@b.test", password: "x".repeat(120_000) }),
    });
    assert.equal(huge.status, 413);

    const notFound = await kirimJson(ctx.baseUrl, "/endpoint-tidak-ada");
    assert.equal(notFound.status, 404);
    assert.equal(notFound.body?.code, "NOT_FOUND");
    assert.equal(
      cocokSkema(
        { $ref: "#/components/schemas/ResponsError" },
        notFound.body,
        dokumenOpenAPI.components.schemas,
      ),
      true,
    );
  });
});

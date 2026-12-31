import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, beforeEach, describe, it } from "node:test";
import jwt from "jsonwebtoken";
import { buatApp } from "../../app.ts";
import { resetCacheKonfigurasi } from "../../src/config/env.ts";
import { getPrisma, setPrisma } from "../../src/db.ts";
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
  data: {
    nama: string;
    email: string;
    nim?: string;
    password: string;
    role?: "admin" | "pengurus" | "anggota";
  },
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

  it("GET /health dan /ready mengembalikan 200, header keamanan, CORS selektif, dan X-Request-Id cocok", async () => {
    const res = await kirimJson(ctx.baseUrl, "/health", {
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
    const evil = await kirimJson(ctx.baseUrl, "/health", {
      headers: { Origin: "https://evil.test" },
    });
    assert.equal(evil.headers.get("access-control-allow-origin"), null);

    const ready = await kirimJson(ctx.baseUrl, "/ready");
    assert.equal(ready.status, 200);
    assert.equal((ready.body?.data as { status: string }).status, "siap");
  });

  it("GET /ready mengembalikan 503 ketika koneksi database gagal tanpa merusak DB utama", async () => {
    const originalPrisma = getPrisma();
    const fakeFailingPrisma = {
      $queryRaw: async () => {
        throw new Error("Simulated DB connection failure");
      },
    } as unknown as ReturnType<typeof getPrisma>;

    setPrisma(fakeFailingPrisma);
    try {
      const res = await kirimJson(ctx.baseUrl, "/ready");
      assert.equal(res.status, 503);
      assert.equal(res.body?.success, false);
      assert.equal((res.body?.data as { status: string }).status, "belum_siap");
      assert.equal(
        (res.body?.data as { checks: { database: string } }).checks.database,
        "gagal",
      );
    } finally {
      setPrisma(originalPrisma);
    }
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
      body: {
        nama: "Hack",
        email: "hack@organisasi.test",
        password: "password-aman-123",
        role: "admin",
      },
    });
    assert.equal(roleTry.status, 400);
    assert.equal(roleTry.body?.code, "VALIDATION_ERROR");

    // Login berhasil -> 200 dengan token JWT
    const okLogin = await kirimJson(ctx.baseUrl, "/auth/login", {
      method: "POST",
      body: { email: "khoirunnisa@organisasi.test", password: "password-aman-123" },
    });
    assert.equal(okLogin.status, 200);
    assert.equal(
      cocokSkema(
        { $ref: "#/components/schemas/ResponsLogin" },
        okLogin.body,
        dokumenOpenAPI.components.schemas,
      ),
      true,
    );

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

  it("RBAC & Autentikasi: menolak tanpa token (401), token rusak (401), token expired HTTP (401), dan role tidak berhak (403)", async () => {
    const noToken = await kirimJson(ctx.baseUrl, "/anggota");
    assert.equal(noToken.status, 401);
    assert.equal(noToken.body?.code, "UNAUTHORIZED");

    const badToken = await kirimJson(ctx.baseUrl, "/auth/me", { token: "bukan.token.jwt" });
    assert.equal(badToken.status, 401);
    assert.equal(badToken.body?.code, "UNAUTHORIZED");

    const anggota = await buatUserDanLogin(ctx.baseUrl, {
      nama: "Anggota Biasa",
      email: "anggota@organisasi.test",
      password: "password-123",
      role: "anggota",
    });

    // Token expired melalui request HTTP nyata -> 401
    const expiredToken = jwt.sign(
      { sub: String(anggota.id), role: "anggota" },
      process.env.JWT_SECRET!,
      { algorithm: "HS256", expiresIn: -10 },
    );
    const expiredRes = await kirimJson(ctx.baseUrl, "/auth/me", { token: expiredToken });
    assert.equal(expiredRes.status, 401);
    assert.equal(expiredRes.body?.code, "UNAUTHORIZED");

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

    const forbiddenRolePatch = await kirimJson(ctx.baseUrl, `/pengguna/${anggota.id}/role`, {
      method: "PATCH",
      token: anggota.token,
      body: { role: "admin" },
    });
    assert.equal(forbiddenRolePatch.status, 403);
    assert.equal(forbiddenRolePatch.body?.code, "FORBIDDEN");
  });

  it("alur CRUD lengkap Anggota, Absensi, Manajemen Role Pengguna, Rekap, dan kasus negatif (400/404/409)", async () => {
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
    const memberBiasa = await buatUserDanLogin(ctx.baseUrl, {
      nama: "Member Promosi",
      email: "member@organisasi.test",
      password: "password-member",
      role: "anggota",
    });

    // Admin melihat daftar pengguna & mengubah role pengguna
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

    const patchRole = await kirimJson(ctx.baseUrl, `/pengguna/${memberBiasa.id}/role`, {
      method: "PATCH",
      token: admin.token,
      body: { role: "pengurus" },
    });
    assert.equal(patchRole.status, 200);
    assert.equal((patchRole.body?.data as { role: string }).role, "pengurus");

    // Pengurus menambah anggota + uji validasi 400 & duplikat 409
    const invalidAgt = await kirimJson(ctx.baseUrl, "/anggota", {
      method: "POST",
      token: pengurus.token,
      body: { id_anggota: "AGT001", nama: "N", nim: "abc", jabatan: "" },
    });
    assert.equal(invalidAgt.status, 400);
    assert.equal(invalidAgt.body?.code, "VALIDATION_ERROR");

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

    const dupAgt = await kirimJson(ctx.baseUrl, "/anggota", {
      method: "POST",
      token: pengurus.token,
      body: { id_anggota: "AGT001", nama: "Duplikat", nim: "240160221018", jabatan: "Ketua" },
    });
    assert.equal(dupAgt.status, 409);
    assert.equal(dupAgt.body?.code, "CONFLICT");

    // GET /anggota, GET /anggota/:id, dan PATCH /anggota/:id
    const listAgt = await kirimJson(ctx.baseUrl, "/anggota?page=1&limit=10", { token: pengurus.token });
    assert.equal(listAgt.status, 200);
    assert.equal(
      cocokSkema(
        { $ref: "#/components/schemas/ResponsDaftarAnggota" },
        listAgt.body,
        dokumenOpenAPI.components.schemas,
      ),
      true,
    );

    const detailAgt = await kirimJson(ctx.baseUrl, "/anggota/AGT001", { token: pengurus.token });
    assert.equal(detailAgt.status, 200);
    assert.equal((detailAgt.body?.data as { nama: string }).nama, "Khoirunnisa Sholeha");

    const patchAgt = await kirimJson(ctx.baseUrl, "/anggota/AGT001", {
      method: "PATCH",
      token: pengurus.token,
      body: { jabatan: "Wakil Ketua" },
    });
    assert.equal(patchAgt.status, 200);
    assert.equal((patchAgt.body?.data as { jabatan: string }).jabatan, "Wakil Ketua");

    // POST /absensi invalid (400), anggota tidak ditemukan (404), dan sukses (201) + duplikat (409)
    const invalidAbs = await kirimJson(ctx.baseUrl, "/absensi", {
      method: "POST",
      token: pengurus.token,
      body: {
        id_absensi: "ABS001",
        id_anggota: "AGT001",
        kegiatan: "Rapat",
        tanggal: "2026-02-30",
        status: "Alpha",
      },
    });
    assert.equal(invalidAbs.status, 400);
    assert.equal(invalidAbs.body?.code, "VALIDATION_ERROR");

    const missingAnggotaAbs = await kirimJson(ctx.baseUrl, "/absensi", {
      method: "POST",
      token: pengurus.token,
      body: {
        id_absensi: "ABS999",
        id_anggota: "AGT999",
        kegiatan: "Rapat Uji",
        tanggal: "2026-12-10",
        status: "Hadir",
      },
    });
    assert.equal(missingAnggotaAbs.status, 404);
    assert.equal(missingAnggotaAbs.body?.code, "NOT_FOUND");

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

    const dupAbs = await kirimJson(ctx.baseUrl, "/absensi", {
      method: "POST",
      token: pengurus.token,
      body: {
        id_absensi: "ABS001",
        id_anggota: "AGT001",
        kegiatan: "Rapat Duplikat",
        tanggal: "2026-12-10",
        status: "Hadir",
      },
    });
    assert.equal(dupAbs.status, 409);
    assert.equal(dupAbs.body?.code, "CONFLICT");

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

    // GET /absensi (filter positif) dan GET /absensi/:id
    const listAbs = await kirimJson(ctx.baseUrl, "/absensi?kegiatan=LDKM", { token: pengurus.token });
    assert.equal(listAbs.status, 200);
    assert.equal((listAbs.body?.data as unknown[]).length, 1);

    const detailAbs = await kirimJson(ctx.baseUrl, "/absensi/ABS001", { token: pengurus.token });
    assert.equal(detailAbs.status, 200);
    assert.equal((detailAbs.body?.data as { id_absensi: string }).id_absensi, "ABS001");

    // PATCH /absensi/:id
    const patchAbs = await kirimJson(ctx.baseUrl, "/absensi/ABS002", {
      method: "PATCH",
      token: pengurus.token,
      body: { status: "Sakit", keterangan: "Surat dokter" },
    });
    assert.equal(patchAbs.status, 200);
    assert.equal((patchAbs.body?.data as { status: string }).status, "Sakit");

    // Filter SQL injection attempt diproses aman sebagai parameter ORM
    const sqli = await kirimJson(ctx.baseUrl, "/absensi?kegiatan=%27%20OR%20%271%27%3D%271", {
      token: pengurus.token,
    });
    assert.equal(sqli.status, 200);
    assert.equal((sqli.body?.data as unknown[]).length, 0);

    // Rekap statistik kehadiran (1 Hadir, 1 Sakit)
    const rekap = await kirimJson(ctx.baseUrl, "/absensi/rekap?id_anggota=AGT001", {
      token: pengurus.token,
    });
    assert.equal(rekap.status, 200);
    assert.deepEqual(rekap.body?.data, {
      id_anggota: "AGT001",
      total: 2,
      hadir: 1,
      izin: 0,
      sakit: 1,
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

    // DELETE pada ID yang tidak ada -> 404 NOT_FOUND
    const delMissingAbs = await kirimJson(ctx.baseUrl, "/absensi/ABS999", {
      method: "DELETE",
      token: admin.token,
    });
    assert.equal(delMissingAbs.status, 404);
    assert.equal(delMissingAbs.body?.code, "NOT_FOUND");

    const delMissingAgt = await kirimJson(ctx.baseUrl, "/anggota/AGT999", {
      method: "DELETE",
      token: admin.token,
    });
    assert.equal(delMissingAgt.status, 404);
    assert.equal(delMissingAgt.body?.code, "NOT_FOUND");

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

  it("Rate Limiting: mengembalikan HTTP 429 TOO_MANY_REQUESTS pada auth limiter dan global limiter", async () => {
    const prevMax = process.env.RATE_LIMIT_MAX;
    const prevAuthMax = process.env.AUTH_RATE_LIMIT_MAX;
    process.env.RATE_LIMIT_MAX = "6";
    process.env.AUTH_RATE_LIMIT_MAX = "2";
    resetCacheKonfigurasi();

    const limitedApp = buatApp(Date.now());
    const limitedServer = limitedApp.listen(0, "127.0.0.1");
    await once(limitedServer, "listening");
    const addr = limitedServer.address();
    assert.ok(addr !== null && typeof addr !== "string");
    const limitedUrl = `http://127.0.0.1:${addr.port}`;

    try {
      // 1. Uji auth rate limiter (limit = 2)
      const a1 = await kirimJson(limitedUrl, "/auth/login", {
        method: "POST",
        body: { email: "nope@organisasi.test", password: "salah-password" },
      });
      const a2 = await kirimJson(limitedUrl, "/auth/login", {
        method: "POST",
        body: { email: "nope@organisasi.test", password: "salah-password" },
      });
      const a3 = await kirimJson(limitedUrl, "/auth/login", {
        method: "POST",
        body: { email: "nope@organisasi.test", password: "salah-password" },
      });
      assert.equal(a1.status, 401);
      assert.equal(a2.status, 401);
      assert.equal(a3.status, 429);
      assert.equal(a3.body?.code, "TOO_MANY_REQUESTS");

      // 2. Uji global rate limiter (sisa kuota global 6 - 3 = 3 request)
      const g1 = await kirimJson(limitedUrl, "/health");
      const g2 = await kirimJson(limitedUrl, "/health");
      const g3 = await kirimJson(limitedUrl, "/health");
      const g4 = await kirimJson(limitedUrl, "/health");
      assert.equal(g1.status, 200);
      assert.equal(g2.status, 200);
      assert.equal(g3.status, 200);
      assert.equal(g4.status, 429);
      assert.equal(g4.body?.code, "TOO_MANY_REQUESTS");
      assert.equal(
        cocokSkema(
          { $ref: "#/components/schemas/ResponsError" },
          g4.body,
          dokumenOpenAPI.components.schemas,
        ),
        true,
      );
    } finally {
      await new Promise<void>((resolve, reject) => {
        limitedServer.close((err) => (err ? reject(err) : resolve()));
      });
      if (prevMax !== undefined) process.env.RATE_LIMIT_MAX = prevMax;
      else delete process.env.RATE_LIMIT_MAX;
      if (prevAuthMax !== undefined) process.env.AUTH_RATE_LIMIT_MAX = prevAuthMax;
      else delete process.env.AUTH_RATE_LIMIT_MAX;
      resetCacheKonfigurasi();
    }
  });
});

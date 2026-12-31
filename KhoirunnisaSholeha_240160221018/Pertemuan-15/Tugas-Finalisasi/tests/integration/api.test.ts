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

describe("Pertemuan 15 - Integrasi Production & Deployment Readiness", () => {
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
    assert.equal(userData.passwordHash, undefined);

    const dup = await kirimJson(ctx.baseUrl, "/auth/register", {
      method: "POST",
      body: { nama: "Duplikat", email: "khoirunnisa@organisasi.test", password: "password-aman-123" },
    });
    assert.equal(dup.status, 409);

    const roleTry = await kirimJson(ctx.baseUrl, "/auth/register", {
      method: "POST",
      body: { nama: "Hack", email: "hack@organisasi.test", password: "password-aman-123", role: "admin" },
    });
    assert.equal(roleTry.status, 400);

    const okLogin = await kirimJson(ctx.baseUrl, "/auth/login", {
      method: "POST",
      body: { email: "khoirunnisa@organisasi.test", password: "password-aman-123" },
    });
    assert.equal(okLogin.status, 200);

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

  it("RBAC & Autentikasi: menolak tanpa token (401), token expired HTTP (401), dan role tak berhak (403)", async () => {
    assert.equal((await kirimJson(ctx.baseUrl, "/anggota")).status, 401);
    assert.equal((await kirimJson(ctx.baseUrl, "/auth/me", { token: "bukan.token.jwt" })).status, 401);

    const anggota = await buatUserDanLogin(ctx.baseUrl, {
      nama: "Anggota Biasa",
      email: "anggota@organisasi.test",
      password: "password-123",
      role: "anggota",
    });

    const expiredToken = jwt.sign(
      { sub: String(anggota.id), role: "anggota" },
      process.env.JWT_SECRET!,
      { algorithm: "HS256", expiresIn: -10 },
    );
    assert.equal((await kirimJson(ctx.baseUrl, "/auth/me", { token: expiredToken })).status, 401);
    assert.equal((await kirimJson(ctx.baseUrl, "/auth/me", { token: anggota.token })).status, 200);
    assert.equal(
      (
        await kirimJson(ctx.baseUrl, "/anggota", {
          method: "POST",
          token: anggota.token,
          body: { id_anggota: "AGT001", nama: "Test", nim: "240160221018", jabatan: "Ketua" },
        })
      ).status,
      403,
    );
  });

  it("alur CRUD lengkap Anggota, Absensi, Role Pengguna, Rekap, dan error (400/404/409)", async () => {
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

    assert.equal(
      (
        await kirimJson(ctx.baseUrl, "/anggota", {
          method: "POST",
          token: pengurus.token,
          body: { id_anggota: "AGT001", nama: "Khoirunnisa Sholeha", nim: "240160221018", jabatan: "Sekretaris" },
        })
      ).status,
      201,
    );
    assert.equal(
      (
        await kirimJson(ctx.baseUrl, "/anggota/AGT001", {
          method: "PATCH",
          token: pengurus.token,
          body: { jabatan: "Wakil Ketua" },
        })
      ).status,
      200,
    );
    assert.equal(
      (
        await kirimJson(ctx.baseUrl, "/absensi", {
          method: "POST",
          token: pengurus.token,
          body: {
            id_absensi: "ABS001",
            id_anggota: "AGT001",
            kegiatan: "Rapat LDKM",
            tanggal: "2026-12-21",
            status: "Hadir",
          },
        })
      ).status,
      201,
    );
    assert.equal(
      (
        await kirimJson(ctx.baseUrl, "/absensi/ABS001", {
          method: "PATCH",
          token: pengurus.token,
          body: { status: "Izin" },
        })
      ).status,
      200,
    );
    const rekap = await kirimJson(ctx.baseUrl, "/absensi/rekap?id_anggota=AGT001", {
      token: pengurus.token,
    });
    assert.equal(rekap.status, 200);
    assert.equal(
      cocokSkema(
        { $ref: "#/components/schemas/ResponsRekap" },
        rekap.body,
        dokumenOpenAPI.components.schemas,
      ),
      true,
    );

    assert.equal((await kirimJson(ctx.baseUrl, "/anggota/AGT001", { method: "DELETE", token: admin.token })).status, 409);
    assert.equal((await kirimJson(ctx.baseUrl, "/absensi/ABS001", { method: "DELETE", token: admin.token })).status, 204);
    assert.equal((await kirimJson(ctx.baseUrl, "/absensi/ABS001", { method: "DELETE", token: admin.token })).status, 404);
    assert.equal((await kirimJson(ctx.baseUrl, "/anggota/AGT001", { method: "DELETE", token: admin.token })).status, 204);
  });

  it("Rate Limiting (429), body > 100kb (413), JSON rusak (400), dan 404", async () => {
    assert.equal(
      (await kirimJson(ctx.baseUrl, "/auth/login", { method: "POST", rawBody: "{broken" })).status,
      400,
    );
    assert.equal(
      (
        await kirimJson(ctx.baseUrl, "/auth/login", {
          method: "POST",
          rawBody: JSON.stringify({ email: "a@b.test", password: "x".repeat(120_000) }),
        })
      ).status,
      413,
    );
    assert.equal((await kirimJson(ctx.baseUrl, "/endpoint-tidak-ada")).status, 404);

    const prevMax = process.env.RATE_LIMIT_MAX;
    process.env.RATE_LIMIT_MAX = "2";
    resetCacheKonfigurasi();
    const limitedApp = buatApp(Date.now());
    const limitedServer = limitedApp.listen(0, "127.0.0.1");
    await once(limitedServer, "listening");
    const addr = limitedServer.address();
    assert.ok(addr !== null && typeof addr !== "string");
    const url = `http://127.0.0.1:${addr.port}`;
    try {
      assert.equal((await kirimJson(url, "/health")).status, 200);
      assert.equal((await kirimJson(url, "/health")).status, 200);
      const third = await kirimJson(url, "/health");
      assert.equal(third.status, 429);
      assert.equal(third.body?.code, "TOO_MANY_REQUESTS");
    } finally {
      await new Promise<void>((resolve, reject) =>
        limitedServer.close((err) => (err ? reject(err) : resolve())),
      );
      if (prevMax !== undefined) process.env.RATE_LIMIT_MAX = prevMax;
      else delete process.env.RATE_LIMIT_MAX;
      resetCacheKonfigurasi();
    }
  });
});

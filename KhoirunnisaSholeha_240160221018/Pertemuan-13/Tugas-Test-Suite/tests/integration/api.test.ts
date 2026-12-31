import assert from "node:assert/strict";
import { once } from "node:events";
import type { Server } from "node:http";
import { after, before, beforeEach, describe, it } from "node:test";
import jwt from "jsonwebtoken";
import { buatApp } from "../../app.ts";
import { resetCacheKonfigurasi } from "../../src/config/env.ts";
import { getPrisma } from "../../src/db.ts";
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

describe("Pertemuan 13 - Test Suite Integrasi REST API", () => {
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

  it("GET /api/health mengembalikan 200, security headers, CORS selektif, dan X-Request-Id cocok", async () => {
    const res = await kirimJson(ctx.baseUrl, "/api/health", {
      headers: { Origin: "http://localhost:5173" },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body?.success, true);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("x-frame-options"), "DENY");
    assert.equal(res.headers.get("access-control-allow-origin"), "http://localhost:5173");
    assert.equal(res.headers.get("x-powered-by"), null);

    const headerId = res.headers.get("x-request-id") ?? "";
    assert.match(headerId, UUID_REGEX);
    assert.equal(res.body?.requestId, headerId);

    const evil = await kirimJson(ctx.baseUrl, "/api/health", {
      headers: { Origin: "https://evil.test" },
    });
    assert.equal(evil.headers.get("access-control-allow-origin"), null);
  });

  it("POST /auth/register & /auth/login: positif (201/200) + negatif (400 role, 409 duplikat, 401 identik)", async () => {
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
    assert.equal(dup.body?.code, "CONFLICT");

    const roleTry = await kirimJson(ctx.baseUrl, "/auth/register", {
      method: "POST",
      body: { nama: "Hack", email: "hack@organisasi.test", password: "password-aman-123", role: "admin" },
    });
    assert.equal(roleTry.status, 400);
    assert.equal(roleTry.body?.code, "VALIDATION_ERROR");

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
    assert.equal(wrongPw.body?.code, "UNAUTHORIZED");
    assert.equal(wrongPw.body?.message, wrongEmail.body?.message);
  });

  it("Autentikasi & RBAC: menolak tanpa token (401), token rusak/expired HTTP (401), dan role tak berhak (403)", async () => {
    assert.equal((await kirimJson(ctx.baseUrl, "/anggota")).status, 401);
    assert.equal((await kirimJson(ctx.baseUrl, "/auth/me", { token: "bukan.token.jwt" })).status, 401);

    const expiredJwt = jwt.sign({ sub: "1", role: "anggota" }, process.env.JWT_SECRET!, {
      algorithm: "HS256",
      expiresIn: -5,
    });
    const expiredRes = await kirimJson(ctx.baseUrl, "/auth/me", { token: expiredJwt });
    assert.equal(expiredRes.status, 401);
    assert.equal(expiredRes.body?.code, "UNAUTHORIZED");

    const anggota = await buatUserDanLogin(ctx.baseUrl, {
      nama: "Anggota Biasa",
      email: "anggota@organisasi.test",
      password: "password-123",
      role: "anggota",
    });

    assert.equal((await kirimJson(ctx.baseUrl, "/auth/me", { token: anggota.token })).status, 200);
    const forb = await kirimJson(ctx.baseUrl, "/anggota", {
      method: "POST",
      token: anggota.token,
      body: { id_anggota: "AGT001", nama: "Test", nim: "240160221018", jabatan: "Ketua" },
    });
    assert.equal(forb.status, 403);
    assert.equal(forb.body?.code, "FORBIDDEN");
    assert.equal((await kirimJson(ctx.baseUrl, "/pengguna", { token: anggota.token })).status, 403);
  });

  it("CRUD Anggota, Absensi, Rekap, & Role Pengguna: kasus positif dan negatif lengkap (400/404/409)", async () => {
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
    const target = await buatUserDanLogin(ctx.baseUrl, {
      nama: "Anggota",
      email: "anggota2@organisasi.test",
      password: "password-anggota",
      role: "anggota",
    });

    // PATCH /pengguna/:id/role positif & negatif
    assert.equal(
      (
        await kirimJson(ctx.baseUrl, `/pengguna/${target.id}/role`, {
          method: "PATCH",
          token: pengurus.token,
          body: { role: "pengurus" },
        })
      ).status,
      403,
    );
    const promo = await kirimJson(ctx.baseUrl, `/pengguna/${target.id}/role`, {
      method: "PATCH",
      token: admin.token,
      body: { role: "pengurus" },
    });
    assert.equal(promo.status, 200);

    // Anggota CRUD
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
        await kirimJson(ctx.baseUrl, "/anggota", {
          method: "POST",
          token: pengurus.token,
          body: { id_anggota: "AGT001", nama: "Dup", nim: "240160221018", jabatan: "Ketua" },
        })
      ).status,
      409,
    );
    assert.equal(
      (
        await kirimJson(ctx.baseUrl, "/anggota", {
          method: "POST",
          token: pengurus.token,
          body: { id_anggota: "A", nama: "", nim: "bad", jabatan: "" },
        })
      ).status,
      400,
    );
    assert.equal((await kirimJson(ctx.baseUrl, "/anggota", { token: pengurus.token })).status, 200);
    assert.equal(
      (
        await kirimJson(ctx.baseUrl, "/anggota/AGT001", {
          method: "PATCH",
          token: pengurus.token,
          body: { jabatan: "Sekretaris Umum" },
        })
      ).status,
      200,
    );

    // Absensi CRUD + Rekap
    assert.equal(
      (
        await kirimJson(ctx.baseUrl, "/absensi", {
          method: "POST",
          token: pengurus.token,
          body: {
            id_absensi: "ABS001",
            id_anggota: "AGT001",
            kegiatan: "Rapat LDKM",
            tanggal: "2026-12-07",
            status: "Hadir",
          },
        })
      ).status,
      201,
    );
    assert.equal(
      (
        await kirimJson(ctx.baseUrl, "/absensi", {
          method: "POST",
          token: pengurus.token,
          body: {
            id_absensi: "ABS002",
            id_anggota: "AGT999",
            kegiatan: "Rapat LDKM",
            tanggal: "2026-12-07",
            status: "Hadir",
          },
        })
      ).status,
      404,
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
    assert.equal((rekap.body?.data as { izin: number }).izin, 1);

    // Filter pencarian case-insensitive pada GET /absensi dan GET /anggota
    const filterAbsensiLower = await kirimJson(ctx.baseUrl, "/absensi?kegiatan=ldkm", {
      token: pengurus.token,
    });
    assert.equal(filterAbsensiLower.status, 200);
    assert.equal((filterAbsensiLower.body?.data as unknown[]).length, 1);

    const filterAnggotaLower = await kirimJson(ctx.baseUrl, "/anggota?search=khoirunnisa", {
      token: pengurus.token,
    });
    assert.equal(filterAnggotaLower.status, 200);
    assert.equal((filterAnggotaLower.body?.data as unknown[]).length, 1);

    // Delete & 409 / 404
    assert.equal((await kirimJson(ctx.baseUrl, "/anggota/AGT001", { method: "DELETE", token: admin.token })).status, 409);
    assert.equal((await kirimJson(ctx.baseUrl, "/absensi/ABS001", { method: "DELETE", token: admin.token })).status, 204);
    assert.equal((await kirimJson(ctx.baseUrl, "/absensi/ABS001", { method: "DELETE", token: admin.token })).status, 404);
    assert.equal((await kirimJson(ctx.baseUrl, "/anggota/AGT001", { method: "DELETE", token: admin.token })).status, 204);
    assert.equal((await kirimJson(ctx.baseUrl, "/anggota/AGT001", { token: admin.token })).status, 404);
  });

  it("menangani JSON rusak (400), body > 100kb (413), route asing (404), dan rate limiting (429)", async () => {
    const broken = await kirimJson(ctx.baseUrl, "/auth/login", { method: "POST", rawBody: "{broken" });
    assert.equal(broken.status, 400);
    assert.equal(broken.body?.code, "VALIDATION_ERROR");

    const huge = await kirimJson(ctx.baseUrl, "/auth/login", {
      method: "POST",
      rawBody: JSON.stringify({ email: "a@b.test", password: "x".repeat(120_000) }),
    });
    assert.equal(huge.status, 413);

    const notFound = await kirimJson(ctx.baseUrl, "/tidak-ada");
    assert.equal(notFound.status, 404);
    assert.equal(notFound.body?.code, "NOT_FOUND");
    assert.equal(notFound.body?.requestId, notFound.headers.get("x-request-id"));

    process.env.RATE_LIMIT_MAX = "2";
    resetCacheKonfigurasi();
    const limitedApp = buatApp();
    const limitedServer: Server = limitedApp.listen(0, "127.0.0.1");
    try {
      await once(limitedServer, "listening");
      const addr = limitedServer.address();
      if (addr === null || typeof addr === "string") throw new Error("Port gagal");
      const url = `http://127.0.0.1:${addr.port}`;
      assert.equal((await fetch(`${url}/`)).status, 200);
      assert.equal((await fetch(`${url}/`)).status, 200);
      const third = await fetch(`${url}/`);
      assert.equal(third.status, 429);
      const body = (await third.json()) as Record<string, unknown>;
      assert.equal(body.code, "TOO_MANY_REQUESTS");
    } finally {
      await new Promise<void>((resolve, reject) =>
        limitedServer.close((err) => (err ? reject(err) : resolve())),
      );
      process.env.RATE_LIMIT_MAX = "500";
      resetCacheKonfigurasi();
    }
  });
});

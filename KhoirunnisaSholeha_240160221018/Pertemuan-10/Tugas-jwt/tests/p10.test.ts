import assert from "node:assert/strict";
import fs from "node:fs";
import type { Server } from "node:http";
import os from "node:os";
import path from "node:path";
import { after, before, beforeEach, describe, it } from "node:test";
import Database from "better-sqlite3";
import jwt from "jsonwebtoken";
import { buatApp } from "../app.ts";
import { bacaKonfigurasi, resetCacheKonfigurasi } from "../src/config/env.ts";
import { buatPrismaClient, disconnectPrisma, getPrisma, setPrisma } from "../src/db.ts";
import { hashPassword } from "../src/service/auth.service.ts";
import type { RolePengguna } from "../src/validation/auth.validation.ts";

const TEST_JWT_SECRET = "test-p10-jwt-secret-key-minimum-32-chars-ok";
const MIGRATION_PATH = path.resolve(
  import.meta.dirname,
  "../prisma/migrations/20261220000000_init/migration.sql",
);

let tempDir: string;
let dbPath: string;
let server: Server;
let baseUrl: string;

async function reqJson<T = Record<string, unknown>>(
  pathname: string,
  options: { method?: string; token?: string; authHeader?: string; body?: unknown } = {},
): Promise<{ status: number; body: T }> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.token !== undefined) headers.Authorization = `Bearer ${options.token}`;
  if (options.authHeader !== undefined) headers.Authorization = options.authHeader;

  const res = await fetch(`${baseUrl}${pathname}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const text = await res.text();
  return { status: res.status, body: (text.length > 0 ? JSON.parse(text) : {}) as T };
}

async function seedRoleUser(
  nama: string,
  email: string,
  nim: string,
  role: RolePengguna,
  password = "PasswordAman123",
): Promise<{ id: number; token: string }> {
  const prisma = getPrisma();
  const passwordHash = await hashPassword(password);
  const created = await prisma.pengguna.create({
    data: { nama, email, nim, passwordHash, role },
  });
  const loginRes = await reqJson<{ data: { token: string } }>("/auth/login", {
    method: "POST",
    body: { email, password },
  });
  assert.equal(loginRes.status, 200);
  return { id: created.id, token: loginRes.body.data.token };
}

before(async () => {
  process.env.JWT_SECRET = TEST_JWT_SECRET;
  process.env.JWT_EXPIRES_IN = "15m";
  resetCacheKonfigurasi();

  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "p10-jwt-test-"));
  dbPath = path.join(tempDir, "test.db");

  const sqlite = new Database(dbPath);
  sqlite.exec(fs.readFileSync(MIGRATION_PATH, "utf-8"));
  sqlite.close();

  setPrisma(buatPrismaClient(`file:${dbPath}`));

  const app = buatApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (address === null || typeof address === "string") {
        throw new Error("Port test tidak tersedia");
      }
      baseUrl = `http://127.0.0.1:${address.port}`;
      resolve();
    });
  });
});

beforeEach(async () => {
  const prisma = getPrisma();
  await prisma.absensi.deleteMany();
  await prisma.anggota.deleteMany();
  await prisma.pengguna.deleteMany();
});

after(async () => {
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
  await disconnectPrisma();
  if (tempDir && fs.existsSync(tempDir)) {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

describe("Pertemuan 10 - Secret & Konfigurasi JWT", () => {
  it("menolak startup apabila JWT_SECRET kosong, < 32 karakter, atau masih placeholder", () => {
    assert.throws(() => bacaKonfigurasi({ JWT_SECRET: "" }), /JWT_SECRET/);
    assert.throws(() => bacaKonfigurasi({ JWT_SECRET: "terlalu-pendek" }), /JWT_SECRET/);
    assert.throws(
      () => bacaKonfigurasi({ JWT_SECRET: "GANTI_DENGAN_SECRET_ACAK_MINIMAL_32_BYTE_HEX" }),
      /JWT_SECRET/,
    );
    const valid = bacaKonfigurasi({ JWT_SECRET: TEST_JWT_SECRET, JWT_EXPIRES_IN: "15m" });
    assert.equal(valid.jwtExpiresIn, "15m");
  });
});

describe("Pertemuan 10 - Register, Login, dan Penerbitan JWT", () => {
  it("POST /auth/register selalu menetapkan role 'anggota' dan menolak field 'role' (400)", async () => {
    const okRes = await reqJson<{ success: boolean; data: { role: string } }>("/auth/register", {
      method: "POST",
      body: {
        nama: "Khoirunnisa Sholeha",
        email: "khoirunnisa@organisasi.test",
        nim: "240160221018",
        password: "PasswordAman123",
      },
    });
    assert.equal(okRes.status, 201);
    assert.equal(okRes.body.data.role, "anggota");

    const blockedRole = await reqJson<{ success: boolean }>("/auth/register", {
      method: "POST",
      body: {
        nama: "Percobaan Admin",
        email: "hack@organisasi.test",
        password: "PasswordAman123",
        role: "admin",
      },
    });
    assert.equal(blockedRole.status, 400);

    const blockedStafRole = await reqJson<{ success: boolean }>("/auth/register", {
      method: "POST",
      body: {
        nama: "Percobaan Staf",
        email: "hack-staf@organisasi.test",
        password: "PasswordAman123",
        role: "staf",
      },
    });
    assert.equal(blockedStafRole.status, 400);

    const dupEmail = await reqJson<{ success: boolean }>("/auth/register", {
      method: "POST",
      body: {
        nama: "Duplikat",
        email: "khoirunnisa@organisasi.test",
        password: "PasswordAman123",
      },
    });
    assert.equal(dupEmail.status, 409);
  });

  it("POST /auth/login menerbitkan JWT HS256 dengan klaim sub, role, iat, exp tanpa passwordHash", async () => {
    await seedRoleUser("Pengurus Uji", "pengurus@organisasi.test", "240160221001", "pengurus");
    const loginRes = await reqJson<{
      success: boolean;
      data: { token: string; user: Record<string, unknown> };
    }>("/auth/login", {
      method: "POST",
      body: { email: "pengurus@organisasi.test", password: "PasswordAman123" },
    });

    assert.equal(loginRes.status, 200);
    assert.equal(typeof loginRes.body.data.token, "string");
    assert.equal("passwordHash" in loginRes.body.data.user, false);

    const decoded = jwt.verify(loginRes.body.data.token, TEST_JWT_SECRET, {
      algorithms: ["HS256"],
    }) as Record<string, unknown>;
    assert.equal(decoded.role, "pengurus");
    assert.equal(typeof decoded.sub, "string");
    assert.equal(typeof decoded.iat, "number");
    assert.equal(typeof decoded.exp, "number");
    assert.equal("password" in decoded, false);
    assert.equal("passwordHash" in decoded, false);

    const wrongPass = await reqJson<{ success: boolean }>("/auth/login", {
      method: "POST",
      body: { email: "pengurus@organisasi.test", password: "SalahPassword" },
    });
    assert.equal(wrongPass.status, 401);
  });
});

describe("Pertemuan 10 - Middleware Authentication (401)", () => {
  it("menolak request tanpa token, skema bukan Bearer, token rusak, alg: none, dan token expired dengan 401", async () => {
    const { token } = await seedRoleUser("Della Kartika", "della@organisasi.test", "240160221002", "anggota");

    const okMe = await reqJson<{ success: boolean; data: { email: string } }>("/auth/me", { token });
    assert.equal(okMe.status, 200);
    assert.equal(okMe.body.data.email, "della@organisasi.test");

    assert.equal((await reqJson("/auth/me")).status, 401);
    assert.equal((await reqJson("/auth/me", { authHeader: "Basic abc" })).status, 401);

    const tampered = `${token.slice(0, -1)}${token.endsWith("a") ? "b" : "a"}`;
    assert.equal((await reqJson("/auth/me", { token: tampered })).status, 401);

    const algNoneHeader = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
    const algNonePayload = Buffer.from(JSON.stringify({ sub: "1", role: "admin" })).toString("base64url");
    assert.equal((await reqJson("/auth/me", { token: `${algNoneHeader}.${algNonePayload}.` })).status, 401);

    const expiredToken = jwt.sign({ sub: "1", role: "anggota" }, TEST_JWT_SECRET, {
      algorithm: "HS256",
      expiresIn: -10,
    });
    assert.equal((await reqJson("/auth/me", { token: expiredToken })).status, 401);
  });
});

describe("Pertemuan 10 - Role-Based Access Control (403) & CRUD Terlindungi", () => {
  it("menerapkan RBAC untuk admin, pengurus, dan anggota pada /pengguna, /anggota, dan /absensi", async () => {
    const admin = await seedRoleUser("Admin", "admin@organisasi.test", "240160221010", "admin");
    const pengurus = await seedRoleUser("Pengurus", "pengurus@organisasi.test", "240160221011", "pengurus");
    const anggota = await seedRoleUser("Anggota", "anggota@organisasi.test", "240160221012", "anggota");

    // GET /pengguna khusus admin
    assert.equal((await reqJson("/pengguna", { token: anggota.token })).status, 403);
    assert.equal((await reqJson("/pengguna", { token: pengurus.token })).status, 403);
    const listUsers = await reqJson<{ success: boolean; data: unknown[] }>("/pengguna", {
      token: admin.token,
    });
    assert.equal(listUsers.status, 200);
    assert.equal(listUsers.body.data.length, 3);

    // PATCH /pengguna/:id/role khusus admin
    assert.equal(
      (
        await reqJson(`/pengguna/${anggota.id}/role`, {
          method: "PATCH",
          token: pengurus.token,
          body: { role: "pengurus" },
        })
      ).status,
      403,
    );
    const promote = await reqJson<{ data: { role: string } }>(`/pengguna/${anggota.id}/role`, {
      method: "PATCH",
      token: admin.token,
      body: { role: "pengurus" },
    });
    assert.equal(promote.status, 200);
    assert.equal(promote.body.data.role, "pengurus");

    // POST /anggota ditolak 403 untuk anggota, diizinkan untuk pengurus
    assert.equal(
      (
        await reqJson("/anggota", {
          method: "POST",
          token: anggota.token,
          body: { id_anggota: "AGT01", nama: "Rico Muhammad F", nim: "240160221020", jabatan: "Bendahara" },
        })
      ).status,
      403,
    );
    const createdAnggota = await reqJson("/anggota", {
      method: "POST",
      token: pengurus.token,
      body: { id_anggota: "AGT01", nama: "Rico Muhammad F", nim: "240160221020", jabatan: "Bendahara" },
    });
    assert.equal(createdAnggota.status, 201);

    // GET /anggota diizinkan untuk semua role login
    assert.equal((await reqJson("/anggota", { token: anggota.token })).status, 200);

    // POST & PATCH /absensi diizinkan untuk pengurus, ditolak untuk anggota (403)
    assert.equal(
      (
        await reqJson("/absensi", {
          method: "POST",
          token: anggota.token,
          body: {
            id_absensi: "ABS01",
            id_anggota: "AGT01",
            kegiatan: "Rapat Kerja",
            tanggal: "2026-11-16",
            status: "Hadir",
          },
        })
      ).status,
      403,
    );
    assert.equal(
      (
        await reqJson("/absensi", {
          method: "POST",
          token: pengurus.token,
          body: {
            id_absensi: "ABS01",
            id_anggota: "AGT01",
            kegiatan: "Rapat Kerja",
            tanggal: "2026-11-16",
            status: "Hadir",
          },
        })
      ).status,
      201,
    );
    assert.equal((await reqJson("/absensi/rekap", { token: anggota.token })).status, 200);

    // DELETE khusus admin (pengurus -> 403, admin -> 204)
    assert.equal((await reqJson("/absensi/ABS01", { method: "DELETE", token: pengurus.token })).status, 403);
    assert.equal((await reqJson("/absensi/ABS01", { method: "DELETE", token: admin.token })).status, 204);
    assert.equal((await reqJson("/anggota/AGT01", { method: "DELETE", token: pengurus.token })).status, 403);
    assert.equal((await reqJson("/anggota/AGT01", { method: "DELETE", token: admin.token })).status, 204);
  });

  it("GET /auth/pengurus hanya mengizinkan role 'pengurus' (admin, staf, anggota ditolak 403; tanpa token 401)", async () => {
    const admin = await seedRoleUser("Admin Eksklusif", "admin-ex@organisasi.test", "240160221040", "admin");
    const pengurus = await seedRoleUser("Pengurus Eksklusif", "pengurus-ex@organisasi.test", "240160221041", "pengurus");
    const staf = await seedRoleUser("Staf Eksklusif", "staf-ex@organisasi.test", "240160221043", "staf");
    const anggota = await seedRoleUser("Anggota Eksklusif", "anggota-ex@organisasi.test", "240160221042", "anggota");

    assert.equal((await reqJson("/auth/pengurus")).status, 401);
    assert.equal((await reqJson("/auth/pengurus", { token: "token.palsu.rusak" })).status, 401);
    assert.equal((await reqJson("/auth/pengurus", { token: admin.token })).status, 403);
    assert.equal((await reqJson("/auth/pengurus", { token: staf.token })).status, 403);
    assert.equal((await reqJson("/auth/pengurus", { token: anggota.token })).status, 403);

    const okPengurus = await reqJson<{
      success: boolean;
      data: { penggunaId: number; role: string; area: string };
    }>("/auth/pengurus", { token: pengurus.token });
    assert.equal(okPengurus.status, 200);
    assert.equal(okPengurus.body.success, true);
    assert.equal(okPengurus.body.data.role, "pengurus");
    assert.equal(okPengurus.body.data.penggunaId, pengurus.id);
  });

  it("GET /auth/staf hanya mengizinkan role 'staf' (401 tanpa/token rusak, 403 admin/pengurus/anggota, 200 staf + promosi tepercaya)", async () => {
    const admin = await seedRoleUser("Admin Uji Staf", "admin-staf@organisasi.test", "240160221050", "admin");
    const pengurus = await seedRoleUser("Pengurus Uji Staf", "pengurus-staf@organisasi.test", "240160221051", "pengurus");
    const anggota = await seedRoleUser("Anggota Uji Staf", "anggota-staf@organisasi.test", "240160221052", "anggota");
    const staf = await seedRoleUser("Staf Resmi", "staf@organisasi.test", "240160221053", "staf");

    // 401 tanpa token dan token rusak
    assert.equal((await reqJson("/auth/staf")).status, 401);
    assert.equal((await reqJson("/auth/staf", { token: "token.palsu.rusak" })).status, 401);

    // 403 untuk admin, pengurus, dan anggota
    assert.equal((await reqJson("/auth/staf", { token: admin.token })).status, 403);
    assert.equal((await reqJson("/auth/staf", { token: pengurus.token })).status, 403);
    assert.equal((await reqJson("/auth/staf", { token: anggota.token })).status, 403);

    // 200 untuk role staf
    const okStaf = await reqJson<{
      success: boolean;
      data: { penggunaId: number; role: string; area: string };
    }>("/auth/staf", { token: staf.token });
    assert.equal(okStaf.status, 200);
    assert.equal(okStaf.body.success, true);
    assert.equal(okStaf.body.data.role, "staf");
    assert.equal(okStaf.body.data.penggunaId, staf.id);

    // Promosi role staf hanya melalui mekanisme tepercaya (admin PATCH /pengguna/:id/role), bukan anggota/registrasi
    assert.equal(
      (
        await reqJson(`/pengguna/${anggota.id}/role`, {
          method: "PATCH",
          token: pengurus.token,
          body: { role: "staf" },
        })
      ).status,
      403,
    );

    const promoteToStaf = await reqJson<{ success: boolean; data: { role: string } }>(
      `/pengguna/${anggota.id}/role`,
      {
        method: "PATCH",
        token: admin.token,
        body: { role: "staf" },
      },
    );
    assert.equal(promoteToStaf.status, 200);
    assert.equal(promoteToStaf.body.data.role, "staf");

    const loginPromoted = await reqJson<{ data: { token: string; user: { role: string } } }>("/auth/login", {
      method: "POST",
      body: { email: "anggota-staf@organisasi.test", password: "PasswordAman123" },
    });
    assert.equal(loginPromoted.status, 200);
    assert.equal(loginPromoted.body.data.user.role, "staf");

    const promotedAccess = await reqJson<{ success: boolean; data: { role: string } }>("/auth/staf", {
      token: loginPromoted.body.data.token,
    });
    assert.equal(promotedAccess.status, 200);
    assert.equal(promotedAccess.body.data.role, "staf");
  });
});

import assert from "node:assert/strict";
import fs from "node:fs";
import type { Server } from "node:http";
import os from "node:os";
import path from "node:path";
import { after, before, beforeEach, describe, it } from "node:test";
import Database from "better-sqlite3";
import { buatApp } from "../app.ts";
import { resetCacheKonfigurasi } from "../src/config/env.ts";
import { buatPrismaClient, disconnectPrisma, getPrisma, setPrisma } from "../src/db.ts";
import { hashPassword } from "../src/service/auth.service.ts";

const TEST_JWT_SECRET = "test-p11-jwt-secret-key-minimum-32-chars-ok";
const MIGRATION_PATH = path.resolve(
  import.meta.dirname,
  "../prisma/migrations/20261220000000_init/migration.sql",
);

let tempDir: string;
let dbPath: string;
let server: Server;
let baseUrl: string;

async function reqRaw(
  pathname: string,
  options: {
    method?: string;
    token?: string;
    headers?: Record<string, string>;
    body?: unknown;
    rawBody?: string;
  } = {},
): Promise<{ status: number; headers: Headers; body: Record<string, unknown> | null }> {
  const headers: Record<string, string> = { ...(options.headers ?? {}) };
  if (options.token !== undefined) headers.Authorization = `Bearer ${options.token}`;
  if (options.body !== undefined || options.rawBody !== undefined) {
    headers["Content-Type"] ??= "application/json";
  }

  const res = await fetch(`${baseUrl}${pathname}`, {
    method: options.method ?? "GET",
    headers,
    body:
      options.rawBody !== undefined
        ? options.rawBody
        : options.body === undefined
          ? undefined
          : JSON.stringify(options.body),
  });
  const text = await res.text();
  return {
    status: res.status,
    headers: res.headers,
    body: text.length > 0 ? (JSON.parse(text) as Record<string, unknown>) : null,
  };
}

before(async () => {
  process.env.JWT_SECRET = TEST_JWT_SECRET;
  process.env.CORS_ORIGIN = "http://localhost:5173";
  process.env.RATE_LIMIT_WINDOW_MS = "60000";
  process.env.RATE_LIMIT_MAX = "100";
  process.env.AUTH_RATE_LIMIT_WINDOW_MS = "60000";
  process.env.AUTH_RATE_LIMIT_MAX = "5";
  resetCacheKonfigurasi();

  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "p11-sec-test-"));
  dbPath = path.join(tempDir, "test.db");

  const sqlite = new Database(dbPath);
  sqlite.exec(fs.readFileSync(MIGRATION_PATH, "utf-8"));
  sqlite.close();

  setPrisma(buatPrismaClient(`file:${dbPath}`));

  const app = buatApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (address === null || typeof address === "string") throw new Error("Port gagal");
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
    await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  }
  await disconnectPrisma();
  if (tempDir && fs.existsSync(tempDir)) {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

describe("Pertemuan 11 - Security Headers, CORS Selektif, & X-Request-Id", () => {
  it("memasang security headers helmet, Permissions-Policy, X-Request-Id, dan mematikan X-Powered-By", async () => {
    const res = await reqRaw("/api/health");
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("x-frame-options"), "DENY");
    assert.equal(res.headers.get("referrer-policy"), "no-referrer");
    assert.equal(res.headers.get("permissions-policy"), "camera=(), microphone=(), geolocation=()");
    assert.equal(res.headers.get("x-powered-by"), null);
    assert.ok(res.headers.get("content-security-policy"));
    assert.match(res.headers.get("x-request-id") ?? "", /^[0-9a-f-]{36}$/i);

    const notFound = await reqRaw("/tidak-ada");
    assert.equal(notFound.status, 404);
    assert.equal(notFound.headers.get("x-content-type-options"), "nosniff");
  });

  it("mengizinkan origin terdaftar pada CORS_ORIGIN dan menolak origin asing", async () => {
    const allowed = await reqRaw("/api/health", {
      headers: { Origin: "http://localhost:5173" },
    });
    assert.equal(allowed.headers.get("access-control-allow-origin"), "http://localhost:5173");

    const blocked = await reqRaw("/api/health", {
      headers: { Origin: "https://evil.test" },
    });
    assert.equal(blocked.headers.get("access-control-allow-origin"), null);
  });
});

describe("Pertemuan 11 - Input Validation, Body Limit (413), & Query Terparameterisasi", () => {
  it("menolak JSON rusak (400), payload > 100kb (413), dan input/query SQLi aman melalui Prisma ORM", async () => {
    const brokenJson = await reqRaw("/auth/login", {
      method: "POST",
      rawBody: "{broken",
    });
    assert.equal(brokenJson.status, 400);

    const hugePayload = JSON.stringify({ data: "x".repeat(120 * 1024) });
    const tooLarge = await reqRaw("/auth/login", {
      method: "POST",
      rawBody: hugePayload,
    });
    assert.equal(tooLarge.status, 413);

    const prisma = getPrisma();
    const hash = await hashPassword("PasswordAman123");
    await prisma.pengguna.create({
      data: { nama: "Pengurus P11", email: "pengurus@p11.test", nim: "240160221018", passwordHash: hash, role: "pengurus" },
    });
    const login = await reqRaw("/auth/login", {
      method: "POST",
      body: { email: "pengurus@p11.test", password: "PasswordAman123" },
    });
    assert.equal(login.status, 200);
    const token = (login.body?.data as { token: string }).token;

    // Input panjang/format salah ditolak 400
    const badMember = await reqRaw("/anggota", {
      method: "POST",
      token,
      body: { id_anggota: "A", nama: "X", nim: "ABC", jabatan: "Z" },
    });
    assert.equal(badMember.status, 400);

    // Validasi panjang minimal kegiatan (< 3 karakter) pada POST /absensi -> 400
    const shortKegiatan = await reqRaw("/absensi", {
      method: "POST",
      token,
      body: {
        id_absensi: "ABS000",
        id_anggota: "AGT001",
        kegiatan: "AB",
        tanggal: "2026-11-23",
        status: "Hadir",
      },
    });
    assert.equal(shortKegiatan.status, 400);
    assert.equal(shortKegiatan.body?.success, false);

    await reqRaw("/anggota", {
      method: "POST",
      token,
      body: { id_anggota: "AGT001", nama: "Khoirunnisa Sholeha", nim: "240160221018", jabatan: "Sekretaris" },
    });
    await reqRaw("/absensi", {
      method: "POST",
      token,
      body: { id_absensi: "ABS001", id_anggota: "AGT001", kegiatan: "Rapat", tanggal: "2026-11-23", status: "Hadir" },
    });

    // Simulasi payload SQL injection di query tidak membocorkan seluruh data / tidak error SQL
    const sqliQuery = await reqRaw(`/absensi?kegiatan=${encodeURIComponent("' OR '1'='1")}`, { token });
    assert.equal(sqliQuery.status, 200);
    assert.equal((sqliQuery.body?.data as unknown[]).length, 0);
  });
});

describe("Pertemuan 11 - Rate Limiting (429 Too Many Requests)", () => {
  it("mengembalikan HTTP 429 pada endpoint /auth/login ketika melampaui AUTH_RATE_LIMIT_MAX serta pada global limiter", async () => {
    // AUTH_RATE_LIMIT_MAX = 5 pada server utama
    for (let i = 0; i < 5; i += 1) {
      await reqRaw("/auth/login", {
        method: "POST",
        body: { email: "tidakada@p11.test", password: "PasswordSalah123" },
      });
    }
    const blockedAuth = await reqRaw("/auth/login", {
      method: "POST",
      body: { email: "tidakada@p11.test", password: "PasswordSalah123" },
    });
    assert.equal(blockedAuth.status, 429);

    // Uji global limiter dengan instance terisolasi berbatas kecil
    process.env.RATE_LIMIT_MAX = "2";
    resetCacheKonfigurasi();
    const limitedApp = buatApp();
    let limitedServer: Server | undefined;
    try {
      await new Promise<void>((resolve) => {
        limitedServer = limitedApp.listen(0, "127.0.0.1", () => resolve());
      });
      const addr = limitedServer!.address();
      if (addr === null || typeof addr === "string") throw new Error("Port gagal");
      const url = `http://127.0.0.1:${addr.port}`;
      assert.equal((await fetch(`${url}/`)).status, 200);
      assert.equal((await fetch(`${url}/`)).status, 200);
      const third = await fetch(`${url}/`);
      assert.equal(third.status, 429);
    } finally {
      if (limitedServer) {
        await new Promise<void>((resolve, reject) =>
          limitedServer!.close((err) => (err ? reject(err) : resolve())),
        );
      }
      process.env.RATE_LIMIT_MAX = "100";
      resetCacheKonfigurasi();
    }
  });

  it("mengembalikan HTTP 429 pada POST /absensi ketika melampaui batas ketat WRITE_RATE_LIMIT_MAX tanpa mengganggu GET/global", async () => {
    const prisma = getPrisma();
    const hash = await hashPassword("PasswordAman123");
    await prisma.pengguna.create({
      data: {
        nama: "Pengurus Limiter",
        email: "write@p11.test",
        nim: "240160221055",
        passwordHash: hash,
        role: "pengurus",
      },
    });
    await prisma.anggota.create({
      data: { id_anggota: "AGT055", nama: "Della Kartika", nim: "240160221056", jabatan: "Ketua" },
    });

    process.env.RATE_LIMIT_MAX = "100";
    process.env.WRITE_RATE_LIMIT_MAX = "2";
    resetCacheKonfigurasi();
    const writeLimitedApp = buatApp();
    let writeServer: Server | undefined;
    try {
      await new Promise<void>((resolve) => {
        writeServer = writeLimitedApp.listen(0, "127.0.0.1", () => resolve());
      });
      const addr = writeServer!.address();
      if (addr === null || typeof addr === "string") throw new Error("Port gagal");
      const url = `http://127.0.0.1:${addr.port}`;

      const loginRes = await fetch(`${url}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "write@p11.test", password: "PasswordAman123" }),
      });
      const token = ((await loginRes.json()) as { data: { token: string } }).data.token;

      const post1 = await fetch(`${url}/absensi`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          id_absensi: "ABS051",
          id_anggota: "AGT055",
          kegiatan: "Rapat Harian 1",
          tanggal: "2026-11-23",
          status: "Hadir",
        }),
      });
      const post2 = await fetch(`${url}/absensi`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          id_absensi: "ABS052",
          id_anggota: "AGT055",
          kegiatan: "Rapat Harian 2",
          tanggal: "2026-11-23",
          status: "Hadir",
        }),
      });
      const post3Blocked = await fetch(`${url}/absensi`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          id_absensi: "ABS053",
          id_anggota: "AGT055",
          kegiatan: "Rapat Harian 3",
          tanggal: "2026-11-23",
          status: "Hadir",
        }),
      });
      assert.equal(post1.status, 201);
      assert.equal(post2.status, 201);
      assert.equal(post3Blocked.status, 429);

      // Endpoint GET global tetap normal karena batas global (100) tidak terpengaruh
      const getStillOk = await fetch(`${url}/absensi`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      assert.equal(getStillOk.status, 200);
    } finally {
      if (writeServer) {
        await new Promise<void>((resolve, reject) =>
          writeServer!.close((err) => (err ? reject(err) : resolve())),
        );
      }
      process.env.WRITE_RATE_LIMIT_MAX = "15";
      resetCacheKonfigurasi();
    }
  });
});

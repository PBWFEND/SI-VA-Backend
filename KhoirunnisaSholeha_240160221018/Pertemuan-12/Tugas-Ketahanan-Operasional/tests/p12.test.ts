import assert from "node:assert/strict";
import fs from "node:fs";
import type { Server } from "node:http";
import os from "node:os";
import path from "node:path";
import { after, before, beforeEach, describe, it } from "node:test";
import Database from "better-sqlite3";
import { buatApp } from "../app.ts";
import { KonfigurasiError, bacaKonfigurasi, resetCacheKonfigurasi } from "../src/config/env.ts";
import { buatPrismaClient, disconnectPrisma, getPrisma, setPrisma } from "../src/db.ts";
import {
  AppError,
  conflictError,
  forbiddenError,
  notFoundError,
  validationError,
} from "../src/errors/app-error.ts";
import { logger, redaksi } from "../src/logger/logger.ts";
import { hashPassword } from "../src/service/auth.service.ts";

const TEST_JWT_SECRET = "test-p12-jwt-secret-key-minimum-32-chars-ok";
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
  options: { method?: string; token?: string; body?: unknown; rawBody?: string } = {},
): Promise<{ status: number; headers: Headers; body: Record<string, unknown> | null }> {
  const headers: Record<string, string> = {};
  if (options.token !== undefined) headers.Authorization = `Bearer ${options.token}`;
  if (options.body !== undefined || options.rawBody !== undefined) {
    headers["Content-Type"] = "application/json";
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
  process.env.NODE_ENV = "test";
  process.env.LOG_LEVEL = "error";
  process.env.JWT_SECRET = TEST_JWT_SECRET;
  resetCacheKonfigurasi();

  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "p12-ops-test-"));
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

describe("Pertemuan 12 - Kelas AppError & Validasi Konfigurasi Environment", () => {
  it("AppError dan factory (termasuk forbiddenError) membawa statusCode, code, details, dan isOperational", () => {
    const errVal = validationError(["field wajib"], "Input salah");
    assert.ok(errVal instanceof AppError);
    assert.equal(errVal.statusCode, 400);
    assert.equal(errVal.code, "VALIDATION_ERROR");
    assert.deepEqual(errVal.details, ["field wajib"]);
    assert.equal(errVal.isOperational, true);

    const errForb = forbiddenError();
    assert.equal(errForb.statusCode, 403);
    assert.equal(errForb.code, "FORBIDDEN");
    assert.equal(notFoundError().code, "NOT_FOUND");
    assert.equal(conflictError().code, "CONFLICT");
  });

  it("bacaKonfigurasi mengumpulkan seluruh error env sekaligus dalam KonfigurasiError & Object.freeze", () => {
    assert.throws(
      () => bacaKonfigurasi({ NODE_ENV: "prod", PORT: "abc", LOG_LEVEL: "verbose", JWT_SECRET: "pendek" }),
      (err: unknown) => {
        assert.ok(err instanceof KonfigurasiError);
        assert.ok(err.masalah.length >= 4);
        assert.ok(err.masalah.some((m) => m.includes("NODE_ENV")));
        assert.ok(err.masalah.some((m) => m.includes("PORT")));
        assert.ok(err.masalah.some((m) => m.includes("LOG_LEVEL")));
        assert.ok(err.masalah.some((m) => m.includes("JWT_SECRET")));
        return true;
      },
    );

    const cfg = bacaKonfigurasi({ NODE_ENV: "development", PORT: "3012", JWT_SECRET: TEST_JWT_SECRET });
    assert.equal(Object.isFrozen(cfg), true);
  });
});

describe("Pertemuan 12 - Structured JSON Logger & Redaksi Informasi Sensitif", () => {
  it("redaksi menyamarkan field sensitif dan LOG_LEVEL=warn menyaring debug/info", () => {
    const redacted = redaksi({
      email: "khoirunnisa@organisasi.test",
      password: "rahasia-password",
      nested: { token: "jwt-123", authorization: "Bearer rahasia", aman: "tetap-tampil" },
    }) as Record<string, unknown>;

    assert.equal(redacted.email, "khoirunnisa@organisasi.test");
    assert.equal(redacted.password, "[REDACTED]");
    assert.equal((redacted.nested as Record<string, unknown>).token, "[REDACTED]");
    assert.equal((redacted.nested as Record<string, unknown>).authorization, "[REDACTED]");
    assert.equal((redacted.nested as Record<string, unknown>).aman, "tetap-tampil");

    const origLogLevel = process.env.LOG_LEVEL;
    process.env.LOG_LEVEL = "warn";
    resetCacheKonfigurasi();

    const capturedStdout: string[] = [];
    const capturedStderr: string[] = [];
    const origOut = process.stdout.write.bind(process.stdout);
    const origErr = process.stderr.write.bind(process.stderr);

    process.stdout.write = ((chunk: string | Uint8Array) => {
      capturedStdout.push(String(chunk));
      return true;
    }) as typeof process.stdout.write;
    process.stderr.write = ((chunk: string | Uint8Array) => {
      capturedStderr.push(String(chunk));
      return true;
    }) as typeof process.stderr.write;

    try {
      logger.debug("pesan debug", { info: 1 });
      logger.info("pesan info", { info: 2 });
      logger.warn("pesan warn", { password: "secret", requestId: "req-1" });
    } finally {
      process.stdout.write = origOut;
      process.stderr.write = origErr;
      process.env.LOG_LEVEL = origLogLevel;
      resetCacheKonfigurasi();
    }

    assert.equal(capturedStdout.length, 0);
    assert.equal(capturedStderr.length, 1);
    const logObj = JSON.parse(capturedStderr[0]) as Record<string, unknown>;
    assert.equal(logObj.tingkat, "warn");
    assert.equal(logObj.pesan, "pesan warn");
    assert.equal(logObj.password, "[REDACTED]");
    assert.equal(logObj.requestId, "req-1");
  });
});

describe("Pertemuan 12 - Error Handler Terpusat, Pemetaan Prisma, & Korelasi X-Request-Id", () => {
  it("mengembalikan format error konsisten dengan code, requestId == X-Request-Id, dan pemetaan Prisma/body parser", async () => {
    const okRes = await reqRaw("/api/health");
    assert.equal(okRes.status, 200);
    const healthReqId = okRes.headers.get("x-request-id") ?? "";
    assert.match(healthReqId, /^[0-9a-f-]{36}$/i);
    assert.equal(okRes.body?.requestId, healthReqId);

    const notFoundRoute = await reqRaw("/route-tidak-ada");
    assert.equal(notFoundRoute.status, 404);
    assert.equal(notFoundRoute.body?.code, "NOT_FOUND");
    assert.equal(notFoundRoute.body?.requestId, notFoundRoute.headers.get("x-request-id"));

    const brokenJson = await reqRaw("/auth/login", { method: "POST", rawBody: "{broken" });
    assert.equal(brokenJson.status, 400);
    assert.equal(brokenJson.body?.code, "VALIDATION_ERROR");

    const prisma = getPrisma();
    const hash = await hashPassword("PasswordAman123");
    await prisma.pengguna.create({
      data: { nama: "Admin P12", email: "admin@p12.test", nim: "240160221018", passwordHash: hash, role: "admin" },
    });
    const login = await reqRaw("/auth/login", {
      method: "POST",
      body: { email: "admin@p12.test", password: "PasswordAman123" },
    });
    const token = (login.body?.data as { token: string }).token;

    // Validasi gagal (400 VALIDATION_ERROR + details)
    const badInput = await reqRaw("/anggota", {
      method: "POST",
      token,
      body: { id_anggota: "A", nama: "", nim: "bad", jabatan: "" },
    });
    assert.equal(badInput.status, 400);
    assert.equal(badInput.body?.code, "VALIDATION_ERROR");
    assert.ok(Array.isArray(badInput.body?.details));

    // P2002 -> 409 CONFLICT
    const reg1 = await reqRaw("/auth/register", {
      method: "POST",
      body: { nama: "Khoirunnisa", email: "dup@p12.test", password: "PasswordAman123" },
    });
    assert.equal(reg1.status, 201);
    const regDup = await reqRaw("/auth/register", {
      method: "POST",
      body: { nama: "Khoirunnisa 2", email: "dup@p12.test", password: "PasswordAman123" },
    });
    assert.equal(regDup.status, 409);
    assert.equal(regDup.body?.code, "CONFLICT");

    // P2025 -> 404 NOT_FOUND
    const notFoundAnggota = await reqRaw("/anggota/AGT999", { token });
    assert.equal(notFoundAnggota.status, 404);
    assert.equal(notFoundAnggota.body?.code, "NOT_FOUND");

    // HTTP 403 FORBIDDEN untuk role anggota pada endpoint khusus admin/pengurus
    const regMember = await reqRaw("/auth/register", {
      method: "POST",
      body: { nama: "Anggota P12", email: "member@p12.test", password: "PasswordAman123" },
    });
    assert.equal(regMember.status, 201);
    const loginMember = await reqRaw("/auth/login", {
      method: "POST",
      body: { email: "member@p12.test", password: "PasswordAman123" },
    });
    const memberToken = (loginMember.body?.data as { token: string }).token;

    const forbiddenUsers = await reqRaw("/pengguna", { token: memberToken });
    assert.equal(forbiddenUsers.status, 403);
    assert.equal(forbiddenUsers.body?.success, false);
    assert.equal(forbiddenUsers.body?.code, "FORBIDDEN");
    assert.equal(forbiddenUsers.body?.requestId, forbiddenUsers.headers.get("x-request-id"));
  });
});

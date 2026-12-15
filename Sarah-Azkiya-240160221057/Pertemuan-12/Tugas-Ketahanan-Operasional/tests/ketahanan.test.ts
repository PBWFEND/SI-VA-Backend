import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import { once } from "node:events";
import type { Server } from "node:http";

process.env.NODE_ENV = "test";
process.env.LOG_LEVEL = "warn";
process.env.CORS_ORIGIN = "http://localhost:5173";
process.env.JWT_SECRET =
  "sarah-azkiya-p12-test-jwt-secret-minimal-32-characters";

const { muatKonfigurasi, ambilKonfigurasi } = await import("../src/config/env.ts");
const { formatLogEntry, redaksi } = await import("../src/logger/logger.ts");
const { app } = await import("../app.ts");
const { prisma } = await import("../client.ts");
const { hashPassword } = await import("../src/service/auth.service.ts");

let server: Server;
let baseUrl = "";
let stafToken = "";
let mhsToken = "";

async function request(path: string, options: RequestInit = {}) {
  const res = await fetch(`${baseUrl}${path}`, options);
  const text = await res.text();
  const body = text ? (JSON.parse(text) as Record<string, unknown>) : null;
  return { status: res.status, headers: res.headers, body };
}

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (!addr || typeof addr === "string") throw new Error("Port gagal dibuka");
  baseUrl = `http://127.0.0.1:${addr.port}`;

  await prisma.buku.deleteMany();
  await prisma.pengguna.deleteMany();
  const passwordHash = await hashPassword("rahasia12345");
  await prisma.pengguna.createMany({
    data: [
      {
        nim: "240160220001",
        nama: "Staf Perpus",
        email: "staf@perpus.test",
        passwordHash,
        role: "staf",
      },
      {
        nim: "240160221057",
        nama: "Sarah Azkiya",
        email: "sarah@perpus.test",
        passwordHash,
        role: "mahasiswa",
      },
    ],
  });

  const sRes = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "staf@perpus.test", password: "rahasia12345" }),
  });
  stafToken = (sRes.body?.data as { token: string }).token;

  const mRes = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "sarah@perpus.test", password: "rahasia12345" }),
  });
  mhsToken = (mRes.body?.data as { token: string }).token;
});

beforeEach(async () => {
  await prisma.buku.deleteMany();
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await prisma.$disconnect();
});

describe("Pertemuan 12 — Error Handling, Logging, Konfigurasi", () => {
  it("memvalidasi dan membekukan konfigurasi dengan Object.freeze serta menolak PORT invalid", () => {
    const cfg = ambilKonfigurasi();
    assert.equal(Object.isFrozen(cfg), true);

    assert.throws(
      () =>
        muatKonfigurasi({
          PORT: "abc",
          JWT_SECRET: "a".repeat(32),
        }),
      /PORT harus bilangan bulat positif/
    );
  });

  it("menyembunyikan password, token, dan secret menjadi [REDACTED] pada logger", () => {
    const hasil = redaksi({
      email: "sarah@perpus.test",
      password: "rahasia-tidak-boleh-tampil",
      token: "eyJhbGciOi...",
      nested: { jwtSecret: "kunci-rahasia" },
    }) as Record<string, unknown>;

    assert.equal(hasil.email, "sarah@perpus.test");
    assert.equal(hasil.password, "[REDACTED]");
    assert.equal(hasil.token, "[REDACTED]");
    assert.equal((hasil.nested as Record<string, unknown>).jwtSecret, "[REDACTED]");

    const jsonLine = formatLogEntry("info", "uji redaksi", {
      password: "abc",
    });
    const parsed = JSON.parse(jsonLine) as Record<string, unknown>;
    assert.equal(parsed.password, "[REDACTED]");
    assert.equal(parsed.tingkat, "info");
    assert.ok(parsed.waktu);
  });

  it("mengembalikan X-Request-Id konsisten antara header dan body response", async () => {
    const res = await request("/health");
    assert.equal(res.status, 200);
    const headerId = res.headers.get("x-request-id") ?? "";
    assert.match(headerId, /^[0-9a-f-]{36}$/);
    assert.equal(res.body?.requestId, headerId);
  });

  it("memetakan Prisma P2002 menjadi 409 CONFLICT dan P2025 menjadi 404 NOT_FOUND", async () => {
    const created = await request("/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        judul: "Clean Code",
        penulis: "Robert Martin",
        tahun: 2008,
        stok: 5,
      }),
    });
    assert.equal(created.status, 201);

    const dup = await request("/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        judul: "Clean Code",
        penulis: "Robert Martin",
        tahun: 2008,
        stok: 2,
      }),
    });
    assert.equal(dup.status, 409);
    assert.equal(dup.body?.code, "CONFLICT");

    const delMissing = await request("/api/buku/999999", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${stafToken}` },
    });
    assert.equal(delMissing.status, 404);
    assert.equal(delMissing.body?.code, "NOT_FOUND");
  });

  it("memetakan AppError NOT_FOUND, VALIDATION_ERROR, UNAUTHORIZED, FORBIDDEN, JSON rusak, dan payload > 100KB", async () => {
    const notFound = await request("/api/buku/999999");
    assert.equal(notFound.status, 404);
    assert.equal(notFound.body?.code, "NOT_FOUND");

    const route404 = await request("/tidak-ada");
    assert.equal(route404.status, 404);
    assert.equal(route404.body?.code, "NOT_FOUND");

    const unauth = await request("/api/buku", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: "Test", penulis: "Anon", stok: 1 }),
    });
    assert.equal(unauth.status, 401);
    assert.equal(unauth.body?.code, "UNAUTHORIZED");

    const forbidden = await request("/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${mhsToken}`,
      },
      body: JSON.stringify({ judul: "Test", penulis: "Anon", stok: 1 }),
    });
    assert.equal(forbidden.status, 403);
    assert.equal(forbidden.body?.code, "FORBIDDEN");

    const badJson = await request("/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: "{broken",
    });
    assert.equal(badJson.status, 400);
    assert.equal(badJson.body?.code, "VALIDATION_ERROR");

    const bigBody = await request("/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        judul: "X".repeat(120_000),
        penulis: "Anon",
        stok: 1,
      }),
    });
    assert.equal(bigBody.status, 413);
    assert.equal(bigBody.body?.code, "VALIDATION_ERROR");
  });
});

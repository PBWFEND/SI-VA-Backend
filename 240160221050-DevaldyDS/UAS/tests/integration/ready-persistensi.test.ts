process.env.NODE_ENV = "test";
process.env.DATABASE_URL = "file:./test-uas.db";
process.env.JWT_SECRET = "test-uas-secret-yang-sangat-panjang-minimal-32-karakter-888";
process.env.JWT_EXPIRES_IN = "15m";
process.env.APP_VERSION = "1.0.0";
process.env.LOG_LEVEL = "error";
process.env.CORS_ORIGINS = "http://localhost:5173";
process.env.POST_BUKU_RATE_LIMIT = "100";
process.env.AUTH_RATE_LIMIT = "100";

import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { once } from "node:events";
import { rmSync } from "node:fs";
import type { Server } from "node:http";
import { after, before, beforeEach, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import * as bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { dokumenOpenAPI } from "../../src/docs/openapi.js";
import { selesaikanRespons, temukanErrorSkema } from "../../src/docs/skema.js";

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const testDbPath = fileURLToPath(new URL("../../prisma/test-uas.db", import.meta.url));

let server: Server;
let baseUrl = "";
let prisma: PrismaClient;
let tokenAdmin = "";

const kirim = async (path: string, init?: RequestInit) => {
  const response = await fetch(`${baseUrl}${path}`, init);
  const text = await response.text();
  let body: unknown = null;
  if (text.length > 0) {
    try { body = JSON.parse(text); } catch { body = text; }
  }
  return { status: response.status, headers: response.headers, body };
};

before(async () => {
  rmSync(testDbPath, { force: true });
  rmSync(`${testDbPath}-journal`, { force: true });

  execSync("npx prisma migrate deploy", {
    cwd: projectRoot,
    env: { ...process.env, DATABASE_URL: "file:./test-uas.db" },
    stdio: "pipe",
  });

  const [{ default: app }, { prisma: prismaClient }] = await Promise.all([
    import("../../app.js"),
    import("../../client.js"),
  ]);
  prisma = prismaClient;

  const passwordHash = await bcrypt.hash("Password123!", 4);
  await prisma.user.create({
    data: { email: "admin.uas@example.com", passwordHash, role: "admin" },
  });

  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (addr === null || typeof addr === "string") throw new Error("Alamat server tidak tersedia");
  baseUrl = `http://127.0.0.1:${addr.port}`;

  const loginRes = await kirim("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin.uas@example.com", password: "Password123!" }),
  });
  assert.equal(loginRes.status, 200);
  tokenAdmin = (loginRes.body as { data: { accessToken: string } }).data.accessToken;
});

beforeEach(async () => {
  await prisma.buku.deleteMany();
});

after(async () => {
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
  if (prisma) await prisma.$disconnect();
  try {
    rmSync(testDbPath, { force: true });
    rmSync(`${testDbPath}-journal`, { force: true });
  } catch {
    // Abaikan lock file sementara di Windows.
  }
});

describe("Endpoint /ready, persistensi SQLite, dan error lintas endpoint", () => {
  it("GET /ready mengembalikan 200 dan sesuai kontrak OpenAPI ResponsReady", async () => {
    const res = await kirim("/ready");
    assert.equal(res.status, 200);
    const requestId = res.headers.get("x-request-id") ?? "";
    assert.match(requestId, /^[0-9a-f-]{36}$/);

    const respKontrak = selesaikanRespons(
      dokumenOpenAPI.paths["/ready"]!.get!.responses["200"]!,
      dokumenOpenAPI.components.responses,
    );
    const skema = respKontrak?.content?.["application/json"]?.schema;
    assert.ok(skema);

    const errors = temukanErrorSkema(skema, res.body, dokumenOpenAPI.components.schemas);
    assert.deepEqual(errors, []);
    assert.equal((res.body as Record<string, unknown>).requestId, requestId);
  });

  it("data bertahan di SQLite setelah disconnect dan reconnect", async () => {
    const createRes = await kirim("/buku", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenAdmin}` },
      body: JSON.stringify({ judul: "Clean Architecture", penulis: "Robert C. Martin", tahun: 2017, stok: 4 }),
    });
    assert.equal(createRes.status, 201);
    const id = (createRes.body as { data: { id: number } }).data.id;

    await prisma.$disconnect();
    const prismaBaru = new PrismaClient({ datasources: { db: { url: "file:./test-uas.db" } } });
    try {
      const tersimpan = await prismaBaru.buku.findUnique({ where: { id } });
      assert.ok(tersimpan);
      assert.equal(tersimpan.judul, "Clean Architecture");
    } finally {
      await prismaBaru.$disconnect();
    }

    const delRes = await kirim(`/buku/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokenAdmin}` },
    });
    assert.equal(delRes.status, 204);
  });

  it("endpoint tidak ada (404) dan JSON rusak (400) memakai format error konsisten", async () => {
    const asing = await kirim("/tidak-ada");
    assert.equal(asing.status, 404);
    assert.equal((asing.body as Record<string, unknown>).code, "NOT_FOUND");
    assert.equal((asing.body as Record<string, unknown>).requestId, asing.headers.get("x-request-id"));

    const rusak = await kirim("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{json tidak valid",
    });
    assert.equal(rusak.status, 400);
    assert.equal((rusak.body as Record<string, unknown>).code, "VALIDATION_ERROR");
    assert.equal((rusak.body as Record<string, unknown>).requestId, rusak.headers.get("x-request-id"));
  });
});

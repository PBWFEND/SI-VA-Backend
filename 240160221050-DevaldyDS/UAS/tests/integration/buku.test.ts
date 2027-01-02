process.env.NODE_ENV = "test";
process.env.DATABASE_URL = "file:./test-buku.db";
process.env.JWT_SECRET = "test-buku-secret-yang-sangat-panjang-minimal-32-karakter-666";
process.env.JWT_EXPIRES_IN = "15m";
process.env.LOG_LEVEL = "error";
process.env.CORS_ORIGINS = "http://localhost:5173";
process.env.POST_BUKU_RATE_LIMIT = "5";
process.env.AUTH_RATE_LIMIT = "100";

import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { once } from "node:events";
import { rmSync } from "node:fs";
import type { Server } from "node:http";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import * as bcrypt from "bcryptjs";
import type { PrismaClient } from "@prisma/client";

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const testDbPath = fileURLToPath(new URL("../../prisma/test-buku.db", import.meta.url));

let server: Server;
let baseUrl = "";
let prisma: PrismaClient;
let tokenAdmin = "";
let tokenMhs = "";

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
    env: { ...process.env, DATABASE_URL: "file:./test-buku.db" },
    stdio: "pipe",
  });

  const [{ default: app }, { prisma: prismaClient }] = await Promise.all([
    import("../../app.js"),
    import("../../client.js"),
  ]);
  prisma = prismaClient;

  const hash = await bcrypt.hash("Password123!", 4);
  await prisma.user.create({ data: { email: "admin@test.com", passwordHash: hash, role: "admin" } });

  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (addr === null || typeof addr === "string") throw new Error("Alamat server tidak tersedia");
  baseUrl = `http://127.0.0.1:${addr.port}`;

  const loginAdmin = await kirim("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@test.com", password: "Password123!" }),
  });
  tokenAdmin = (loginAdmin.body as { data: { accessToken: string } }).data.accessToken;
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

describe("Integrasi auth, RBAC, CRUD buku, dan keamanan", () => {
  it("GET /health mengembalikan 200 dengan X-Request-Id konsisten", async () => {
    const res = await kirim("/health");
    assert.equal(res.status, 200);
    const id = res.headers.get("x-request-id");
    assert.equal((res.body as { requestId: string }).requestId, id);
  });

  it("registrasi membuat mahasiswa, menolak duplikat 409, dan login mengembalikan JWT", async () => {
    const reg = await kirim("/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "mhs@test.com", password: "Password123!" }),
    });
    assert.equal(reg.status, 201);
    assert.equal((reg.body as { data: { role: string } }).data.role, "mahasiswa");

    const dup = await kirim("/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "mhs@test.com", password: "Password123!" }),
    });
    assert.equal(dup.status, 409);

    const gagal = await kirim("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "mhs@test.com", password: "SalahPassword" }),
    });
    assert.equal(gagal.status, 401);

    const loginMhs = await kirim("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "mhs@test.com", password: "Password123!" }),
    });
    assert.equal(loginMhs.status, 200);
    tokenMhs = (loginMhs.body as { data: { accessToken: string } }).data.accessToken;
  });

  it("menjalankan CRUD penuh, filter minStok, serta kasus 401/403/400/404/409", async () => {
    assert.equal((await kirim("/buku")).status, 401);

    const tolak = await kirim("/buku", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenMhs}` },
      body: JSON.stringify({ judul: "Dilarang", penulis: "Mhs", tahun: 2024, stok: 1 }),
    });
    assert.equal(tolak.status, 403);

    const buat = await kirim("/buku", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenAdmin}` },
      body: JSON.stringify({ judul: "Clean Code", penulis: "Robert C. Martin", tahun: 2008, stok: 5 }),
    });
    assert.equal(buat.status, 201);
    const id = (buat.body as { data: { id: number } }).data.id;

    const dup = await kirim("/buku", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenAdmin}` },
      body: JSON.stringify({ judul: "Clean Code", penulis: "Robert C. Martin", tahun: 2008, stok: 5 }),
    });
    assert.equal(dup.status, 409);

    const filter = await kirim("/buku?minStok=3", {
      headers: { Authorization: `Bearer ${tokenMhs}` },
    });
    assert.equal(filter.status, 200);
    assert.equal((filter.body as { data: unknown[] }).data.length, 1);

    assert.equal((await kirim("/buku/abc", { headers: { Authorization: `Bearer ${tokenMhs}` } })).status, 400);
    assert.equal((await kirim("/buku/999999", { headers: { Authorization: `Bearer ${tokenMhs}` } })).status, 404);

    const ubah = await kirim(`/buku/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenAdmin}` },
      body: JSON.stringify({ stok: 12 }),
    });
    assert.equal(ubah.status, 200);
    assert.equal((ubah.body as { data: { stok: number } }).data.stok, 12);

    const hapus = await kirim(`/buku/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokenAdmin}` },
    });
    assert.equal(hapus.status, 204);
  });

  it("menolak payload >10KB (413), origin CORS asing (403), dan rate limit (429)", async () => {
    const besar = await kirim("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "a@b.com", password: "x".repeat(12_000) }),
    });
    assert.equal(besar.status, 413);

    const corsRes = await kirim("/health", {
      headers: { Origin: "http://evil.example.com" },
    });
    assert.equal(corsRes.status, 403);

    const statusList: number[] = [];
    for (let i = 0; i < 6; i++) {
      const r = await kirim("/buku", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenAdmin}` },
        body: JSON.stringify({ judul: `Buku Uji ${i}`, penulis: "Penulis Uji", tahun: 2024, stok: 1 }),
      });
      statusList.push(r.status);
    }
    assert.ok(statusList.includes(429), `Harus memicu 429, didapat: ${statusList.join(",")}`);
  });
});

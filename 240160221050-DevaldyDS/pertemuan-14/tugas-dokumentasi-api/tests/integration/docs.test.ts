process.env.NODE_ENV = "test";
process.env.DATABASE_URL = "file:./test-docs.db";
process.env.JWT_SECRET =
  "test-docs-secret-yang-sangat-panjang-minimal-32-karakter-999";
process.env.JWT_EXPIRES_IN = "15m";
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
import type { PrismaClient } from "@prisma/client";
import { dokumenOpenAPI } from "../../src/docs/openapi.js";
import { selesaikanRespons, temukanErrorSkema } from "../../src/docs/skema.js";

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const testDbPath = fileURLToPath(
  new URL("../../prisma/test-docs.db", import.meta.url),
);

let server: Server;
let baseUrl = "";
let prisma: PrismaClient;
let generateAccessToken: (user: {
  id: number;
  email: string;
  role: string;
}) => string;
let passwordHashUji = "";
let tokenAdmin = "";
let tokenMahasiswa = "";

interface HasilHttp {
  status: number;
  headers: Headers;
  text: string;
  body: unknown;
}

const kirim = async (path: string, init?: RequestInit): Promise<HasilHttp> => {
  const response = await fetch(`${baseUrl}${path}`, init);
  const text = await response.text();
  let body: unknown = null;
  if (text.length > 0) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }
  return { status: response.status, headers: response.headers, text, body };
};

const jsonReq = (method: string, body: unknown, token?: string): RequestInit => ({
  method,
  headers: {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  },
  body: typeof body === "string" ? body : JSON.stringify(body),
});

const sesuaiResponseKontrak = (
  method: "get" | "post" | "patch" | "delete",
  template: string,
  res: HasilHttp,
) => {
  const operasi = dokumenOpenAPI.paths[template]?.[method];
  assert.ok(operasi, `Operasi ${method.toUpperCase()} ${template} tidak ada di dokumen`);

  const responsMentah = operasi.responses[String(res.status)];
  assert.ok(
    responsMentah,
    `Status ${res.status} pada ${method.toUpperCase()} ${template} tidak terdokumentasi`,
  );

  const respons = selesaikanRespons(
    responsMentah,
    dokumenOpenAPI.components.responses,
  );
  assert.ok(respons, `Ref response ${res.status} pada ${template} gagal diselesaikan`);

  const headerId = res.headers.get("x-request-id") ?? "";
  assert.match(headerId, /^[0-9a-f-]{36}$/);

  if (res.status === 204) {
    assert.equal(res.text, "");
    return;
  }

  const skema = respons.content?.["application/json"]?.schema;
  assert.ok(skema, `Skema JSON tidak ditemukan untuk ${res.status} ${method} ${template}`);

  const errors = temukanErrorSkema(skema, res.body, dokumenOpenAPI.components.schemas);
  assert.deepEqual(
    errors,
    [],
    `Response ${method.toUpperCase()} ${template} (${res.status}) tidak sesuai skema`,
  );

  const bodyObj = res.body as Record<string, unknown>;
  assert.equal(bodyObj.requestId, headerId);
};

before(async () => {
  rmSync(testDbPath, { force: true });
  rmSync(`${testDbPath}-journal`, { force: true });

  execSync("npx prisma migrate deploy", {
    cwd: projectRoot,
    env: { ...process.env, DATABASE_URL: "file:./test-docs.db" },
    stdio: "pipe",
  });

  const [{ default: app }, { prisma: prismaClient }, authService] =
    await Promise.all([
      import("../../app.js"),
      import("../../client.js"),
      import("../../src/auth/auth.service.js"),
    ]);

  prisma = prismaClient;
  generateAccessToken = authService.generateAccessToken;
  passwordHashUji = await bcrypt.hash("Password123!", 4);

  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  const alamat = server.address();
  if (alamat === null || typeof alamat === "string") {
    throw new Error("Alamat server test docs tidak tersedia");
  }
  baseUrl = `http://127.0.0.1:${alamat.port}`;
});

beforeEach(async () => {
  await prisma.buku.deleteMany();
  await prisma.user.deleteMany();

  const admin = await prisma.user.create({
    data: {
      email: "admin.docs@example.com",
      passwordHash: passwordHashUji,
      role: "admin",
    },
    select: { id: true, email: true, role: true },
  });

  const mahasiswa = await prisma.user.create({
    data: {
      email: "mhs.docs@example.com",
      passwordHash: passwordHashUji,
      role: "mahasiswa",
    },
    select: { id: true, email: true, role: true },
  });

  tokenAdmin = generateAccessToken(admin);
  tokenMahasiswa = generateAccessToken(mahasiswa);
});

after(async () => {
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
  if (prisma) {
    await prisma.$disconnect();
  }
  try {
    rmSync(testDbPath, { force: true });
    rmSync(`${testDbPath}-journal`, { force: true });
  } catch {
    // Jika file masih terkunci sementara di Windows, before() berikutnya akan membersihkannya.
  }
});

describe("Endpoint dokumentasi /openapi.json dan /docs", () => {
  it("menyajikan /openapi.json dengan Cache-Control no-store dan X-Request-Id", async () => {
    const res = await kirim("/openapi.json");
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store");
    assert.match(res.headers.get("x-request-id") ?? "", /^[0-9a-f-]{36}$/);

    const doc = res.body as Record<string, unknown>;
    assert.equal(doc.openapi, "3.1.0");
    assert.ok(doc.paths && typeof doc.paths === "object");
  });

  it("menyajikan halaman HTML /docs yang memuat judul dan seluruh endpoint", async () => {
    const res = await kirim("/docs");
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type") ?? "", /text\/html/);
    assert.ok(res.text.includes("REST API Manajemen Buku"));
    for (const path of ["/health", "/auth/register", "/auth/login", "/buku", "/buku/{id}"]) {
      assert.ok(res.text.includes(path), `Halaman /docs tidak memuat ${path}`);
    }
  });
});

describe("Kesesuaian response nyata dengan skema OpenAPI", () => {
  it("GET /health (200) sesuai kontrak", async () => {
    const res = await kirim("/health");
    assert.equal(res.status, 200);
    sesuaiResponseKontrak("get", "/health", res);
  });

  it("POST /auth/register (201, 400, 409) sesuai kontrak", async () => {
    const ok = await kirim(
      "/auth/register",
      jsonReq("POST", { email: "baru.docs@example.com", password: "Password123!" }),
    );
    assert.equal(ok.status, 201);
    sesuaiResponseKontrak("post", "/auth/register", ok);

    const dup = await kirim(
      "/auth/register",
      jsonReq("POST", { email: "mhs.docs@example.com", password: "Password123!" }),
    );
    assert.equal(dup.status, 409);
    sesuaiResponseKontrak("post", "/auth/register", dup);

    const bad = await kirim(
      "/auth/register",
      jsonReq("POST", { email: "salah", password: "123" }),
    );
    assert.equal(bad.status, 400);
    sesuaiResponseKontrak("post", "/auth/register", bad);
  });

  it("POST /auth/login (200, 401) sesuai kontrak", async () => {
    const ok = await kirim(
      "/auth/login",
      jsonReq("POST", { email: "admin.docs@example.com", password: "Password123!" }),
    );
    assert.equal(ok.status, 200);
    sesuaiResponseKontrak("post", "/auth/login", ok);

    const salah = await kirim(
      "/auth/login",
      jsonReq("POST", { email: "admin.docs@example.com", password: "SalahPassword!" }),
    );
    assert.equal(salah.status, 401);
    sesuaiResponseKontrak("post", "/auth/login", salah);
  });

  it("GET /buku (401, 400, 200) sesuai kontrak", async () => {
    const tanpaToken = await kirim("/buku");
    assert.equal(tanpaToken.status, 401);
    sesuaiResponseKontrak("get", "/buku", tanpaToken);

    const querySalah = await kirim("/buku?minStok=abc", {
      headers: { Authorization: `Bearer ${tokenAdmin}` },
    });
    assert.equal(querySalah.status, 400);
    sesuaiResponseKontrak("get", "/buku", querySalah);

    const ok = await kirim("/buku", {
      headers: { Authorization: `Bearer ${tokenMahasiswa}` },
    });
    assert.equal(ok.status, 200);
    sesuaiResponseKontrak("get", "/buku", ok);
  });

  it("GET /buku/{id} (200, 400, 404) sesuai kontrak", async () => {
    const dibuat = await kirim(
      "/buku",
      jsonReq(
        "POST",
        { judul: "Clean Code", penulis: "Robert Martin", tahun: 2008, stok: 5 },
        tokenAdmin,
      ),
    );
    const id = (dibuat.body as { data: { id: number } }).data.id;

    const ok = await kirim(`/buku/${id}`, {
      headers: { Authorization: `Bearer ${tokenMahasiswa}` },
    });
    assert.equal(ok.status, 200);
    sesuaiResponseKontrak("get", "/buku/{id}", ok);

    const bad = await kirim("/buku/abc", {
      headers: { Authorization: `Bearer ${tokenAdmin}` },
    });
    assert.equal(bad.status, 400);
    sesuaiResponseKontrak("get", "/buku/{id}", bad);

    const missing = await kirim("/buku/999", {
      headers: { Authorization: `Bearer ${tokenAdmin}` },
    });
    assert.equal(missing.status, 404);
    sesuaiResponseKontrak("get", "/buku/{id}", missing);
  });

  it("POST /buku (201, 400, 403, 409, 413) sesuai kontrak", async () => {
    const forbidden = await kirim(
      "/buku",
      jsonReq(
        "POST",
        { judul: "Clean Code", penulis: "Robert Martin", tahun: 2008, stok: 1 },
        tokenMahasiswa,
      ),
    );
    assert.equal(forbidden.status, 403);
    sesuaiResponseKontrak("post", "/buku", forbidden);

    const bad = await kirim(
      "/buku",
      jsonReq("POST", { judul: "", penulis: "X", tahun: 900, stok: -1 }, tokenAdmin),
    );
    assert.equal(bad.status, 400);
    sesuaiResponseKontrak("post", "/buku", bad);

    const besar = await kirim(
      "/buku",
      jsonReq(
        "POST",
        JSON.stringify({ judul: "A".repeat(12_000), penulis: "Tes", tahun: 2024 }),
        tokenAdmin,
      ),
    );
    assert.equal(besar.status, 413);
    sesuaiResponseKontrak("post", "/buku", besar);

    const ok = await kirim(
      "/buku",
      jsonReq(
        "POST",
        { judul: "Clean Code", penulis: "Robert Martin", tahun: 2008, stok: 5 },
        tokenAdmin,
      ),
    );
    assert.equal(ok.status, 201);
    sesuaiResponseKontrak("post", "/buku", ok);

    const dup = await kirim(
      "/buku",
      jsonReq(
        "POST",
        { judul: "Clean Code", penulis: "Robert Martin", tahun: 2008, stok: 5 },
        tokenAdmin,
      ),
    );
    assert.equal(dup.status, 409);
    sesuaiResponseKontrak("post", "/buku", dup);
  });

  it("PATCH /buku/{id} (200, 400, 404) sesuai kontrak", async () => {
    const dibuat = await kirim(
      "/buku",
      jsonReq(
        "POST",
        { judul: "Clean Code", penulis: "Robert Martin", tahun: 2008, stok: 5 },
        tokenAdmin,
      ),
    );
    const id = (dibuat.body as { data: { id: number } }).data.id;

    const ok = await kirim(`/buku/${id}`, jsonReq("PATCH", { stok: 10 }, tokenAdmin));
    assert.equal(ok.status, 200);
    sesuaiResponseKontrak("patch", "/buku/{id}", ok);

    const bad = await kirim(`/buku/${id}`, jsonReq("PATCH", {}, tokenAdmin));
    assert.equal(bad.status, 400);
    sesuaiResponseKontrak("patch", "/buku/{id}", bad);

    const missing = await kirim(
      "/buku/999",
      jsonReq("PATCH", { stok: 10 }, tokenAdmin),
    );
    assert.equal(missing.status, 404);
    sesuaiResponseKontrak("patch", "/buku/{id}", missing);
  });

  it("DELETE /buku/{id} (204, 403, 404) sesuai kontrak", async () => {
    const dibuat = await kirim(
      "/buku",
      jsonReq(
        "POST",
        { judul: "Clean Code", penulis: "Robert Martin", tahun: 2008, stok: 5 },
        tokenAdmin,
      ),
    );
    const id = (dibuat.body as { data: { id: number } }).data.id;

    const forbidden = await kirim(`/buku/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokenMahasiswa}` },
    });
    assert.equal(forbidden.status, 403);
    sesuaiResponseKontrak("delete", "/buku/{id}", forbidden);

    const ok = await kirim(`/buku/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokenAdmin}` },
    });
    assert.equal(ok.status, 204);
    sesuaiResponseKontrak("delete", "/buku/{id}", ok);

    const missing = await kirim("/buku/999", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokenAdmin}` },
    });
    assert.equal(missing.status, 404);
    sesuaiResponseKontrak("delete", "/buku/{id}", missing);
  });
});

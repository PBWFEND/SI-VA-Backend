import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import { once } from "node:events";
import type { Server } from "node:http";

process.env.RATE_LIMIT_WINDOW_MS = "15000";
process.env.RATE_LIMIT_MAX = "30";
process.env.AUTH_RATE_LIMIT_MAX = "15";
process.env.CORS_ORIGIN = "http://localhost:5173,http://localhost:3000";
process.env.JWT_SECRET =
  "sarah-azkiya-p11-test-jwt-secret-key-minimal-32-characters";

const { app } = await import("../app.ts");
const { prisma } = await import("../client.ts");
const { hashPassword } = await import("../src/service/auth.service.ts");

let server: Server;
let baseUrl = "";
let stafToken = "";
let mahasiswaToken = "";

async function request(
  path: string,
  options: RequestInit = {}
): Promise<{ status: number; headers: Headers; body: unknown }> {
  const res = await fetch(`${baseUrl}${path}`, options);
  const text = await res.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  return { status: res.status, headers: res.headers, body };
}

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (!addr || typeof addr === "string") throw new Error("Port tidak tersedia");
  baseUrl = `http://127.0.0.1:${addr.port}`;

  await prisma.buku.deleteMany();
  await prisma.pengguna.deleteMany();

  const passwordHash = await hashPassword("rahasia12345");
  await prisma.pengguna.createMany({
    data: [
      {
        nim: "240160220001",
        nama: "Petugas Perpustakaan",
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

  const resStaf = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "staf@perpus.test", password: "rahasia12345" }),
  });
  stafToken = (resStaf.body as { data: { token: string } }).data.token;

  const resMhs = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "sarah@perpus.test", password: "rahasia12345" }),
  });
  mahasiswaToken = (resMhs.body as { data: { token: string } }).data.token;
});

beforeEach(async () => {
  await prisma.buku.deleteMany();
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await prisma.$disconnect();
});

describe("Pertemuan 11 — Keamanan Backend & API", () => {
  it("memasang security header Helmet, X-Request-Id, dan menonaktifkan X-Powered-By", async () => {
    const res = await request("/health");
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.ok(res.headers.get("x-frame-options"));
    assert.equal(res.headers.get("x-powered-by"), null);
    assert.match(res.headers.get("x-request-id") ?? "", /^[0-9a-f-]{36}$/);
  });

  it("tetap memasang security header pada response 404", async () => {
    const res = await request("/endpoint-tidak-ada");
    assert.equal(res.status, 404);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  });

  it("mengizinkan Origin terdaftar dan menolak Origin tidak terdaftar pada CORS", async () => {
    const allowed = await request("/health", {
      headers: { Origin: "http://localhost:5173" },
    });
    assert.equal(
      allowed.headers.get("access-control-allow-origin"),
      "http://localhost:5173"
    );

    const blocked = await request("/health", {
      headers: { Origin: "https://evil.test" },
    });
    assert.equal(blocked.headers.get("access-control-allow-origin"), null);
  });

  it("menolak query minStok invalid dan overflow integer dengan 400", async () => {
    const nonAngka = await request("/api/buku?minStok=abc");
    assert.equal(nonAngka.status, 400);

    const overflow = await request("/api/buku?minStok=999999999999999999999");
    assert.equal(overflow.status, 400);
  });

  it("mencegah SQL Injection pada parameter pencarian dengan query terparameterisasi", async () => {
    await request("/api/buku", {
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

    const sqli = await request(
      `/api/buku?judul=${encodeURIComponent("' OR '1'='1")}`
    );
    assert.equal(sqli.status, 200);
    assert.deepEqual((sqli.body as { data: unknown[] }).data, []);
  });

  it("menolak JSON rusak (400), body > 100 KB (413), dan input buku invalid (400)", async () => {
    const brokenJson = await request("/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: "{broken",
    });
    assert.equal(brokenJson.status, 400);

    const bigPayload = JSON.stringify({
      judul: "A".repeat(120_000),
      penulis: "Uji",
      tahun: 2024,
      stok: 1,
    });
    const oversized = await request("/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: bigPayload,
    });
    assert.equal(oversized.status, 413);

    const invalidBuku = await request("/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        judul: "A",
        penulis: "",
        tahun: 900,
        stok: 2147483648,
      }),
    });
    assert.equal(invalidBuku.status, 400);
  });

  it("mewajibkan autentikasi (401) dan role yang tepat (403) pada operasi tulis buku", async () => {
    const noToken = await request("/api/buku", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        judul: "Refactoring",
        penulis: "Martin Fowler",
        tahun: 2018,
        stok: 3,
      }),
    });
    assert.equal(noToken.status, 401);

    const mhsForbidden = await request("/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${mahasiswaToken}`,
      },
      body: JSON.stringify({
        judul: "Refactoring",
        penulis: "Martin Fowler",
        tahun: 2018,
        stok: 3,
      }),
    });
    assert.equal(mhsForbidden.status, 403);

    const stafAllowed = await request("/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        judul: "Refactoring",
        penulis: "Martin Fowler",
        tahun: 2018,
        stok: 3,
      }),
    });
    assert.equal(stafAllowed.status, 201);
  });

  it("menolak request berlebih dengan status 429 Too Many Requests", async () => {
    let hit429 = false;
    for (let i = 0; i < 35; i++) {
      const res = await request("/health");
      if (res.status === 429) {
        hit429 = true;
        break;
      }
    }
    assert.equal(hit429, true);
  });
});

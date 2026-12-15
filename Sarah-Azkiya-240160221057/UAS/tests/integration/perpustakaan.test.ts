import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import { once } from "node:events";
import type { Server } from "node:http";

process.env.NODE_ENV = "test";
process.env.LOG_LEVEL = "error";
process.env.CORS_ORIGIN = "http://localhost:5173";
process.env.RATE_LIMIT_MAX = "200";
process.env.AUTH_RATE_LIMIT_MAX = "50";
process.env.JWT_SECRET =
  "sarah-azkiya-uas-integration-test-jwt-secret-min-32-chars";

const { createApp } = await import("../../app.ts");
const { prisma } = await import("../../db.ts");
const { hashPassword } = await import("../../src/service/auth.service.ts");
const { cocokSkema } = await import("../../src/docs/skema.ts");
const { dokumenOpenAPI } = await import("../../src/docs/openapi.ts");

let server: Server;
let baseUrl = "";
let serverDown: Server;
let urlDown = "";
let stafToken = "";
let dosenToken = "";
let mhsToken = "";

async function kirim(path: string, init: RequestInit = {}, root = baseUrl) {
  const res = await fetch(`${root}${path}`, init);
  const text = await res.text();
  return {
    status: res.status,
    headers: res.headers,
    text,
    body: (() => {
      try {
        return text ? (JSON.parse(text) as Record<string, unknown>) : {};
      } catch {
        return {};
      }
    })(),
  };
}

before(async () => {
  const app = createApp();
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const a1 = server.address();
  if (!a1 || typeof a1 === "string") throw new Error("Port gagal");
  baseUrl = `http://127.0.0.1:${a1.port}`;

  const appDown = createApp(async () => false);
  serverDown = appDown.listen(0, "127.0.0.1");
  await once(serverDown, "listening");
  const a2 = serverDown.address();
  if (!a2 || typeof a2 === "string") throw new Error("Port gagal");
  urlDown = `http://127.0.0.1:${a2.port}`;
});

beforeEach(async () => {
  await prisma.peminjaman.deleteMany();
  await prisma.buku.deleteMany();
  await prisma.anggota.deleteMany();
  await prisma.pengguna.deleteMany();

  const passwordHash = await hashPassword("PasswordKuat123");
  await prisma.pengguna.createMany({
    data: [
      {
        nim: "240160220001",
        nama: "Petugas Staf",
        email: "staf@perpus.test",
        passwordHash,
        role: "staf",
      },
      {
        nim: "240160220002",
        nama: "Dosen Penguji",
        email: "dosen@perpus.test",
        passwordHash,
        role: "dosen",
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

  const lStaf = await kirim("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "staf@perpus.test", password: "PasswordKuat123" }),
  });
  stafToken = (lStaf.body.data as { token: string }).token;

  const lDosen = await kirim("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "dosen@perpus.test", password: "PasswordKuat123" }),
  });
  dosenToken = (lDosen.body.data as { token: string }).token;

  const lMhs = await kirim("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "sarah@perpus.test", password: "PasswordKuat123" }),
  });
  mhsToken = (lMhs.body.data as { token: string }).token;
});

after(async () => {
  await new Promise<void>((r) => server.close(() => r()));
  await new Promise<void>((r) => serverDown.close(() => r()));
  await prisma.$disconnect();
});

describe("Integration Test UAS — Kesehatan, Keamanan, & Dokumentasi", () => {
  it("menyajikan /health (200), /ready (200 dan 503), security headers, dan /openapi.json", async () => {
    const h = await kirim("/health");
    assert.equal(h.status, 200);
    assert.equal(h.headers.get("x-content-type-options"), "nosniff");
    assert.equal(h.body.requestId, h.headers.get("x-request-id"));

    const rOk = await kirim("/ready");
    assert.equal(rOk.status, 200);

    const rFail = await kirim("/ready", {}, urlDown);
    assert.equal(rFail.status, 503);

    const corsAllow = await kirim("/health", {
      headers: { Origin: "http://localhost:5173" },
    });
    assert.equal(
      corsAllow.headers.get("access-control-allow-origin"),
      "http://localhost:5173"
    );

    const corsBlock = await kirim("/health", {
      headers: { Origin: "https://evil.test" },
    });
    assert.equal(corsBlock.headers.get("access-control-allow-origin"), null);

    const spec = await kirim("/openapi.json");
    assert.equal(spec.status, 200);
    assert.equal(spec.headers.get("cache-control"), "no-store");

    const docs = await kirim("/docs");
    assert.equal(docs.status, 200);
    assert.match(docs.headers.get("content-type") ?? "", /text\/html/);
  });
});

describe("Integration Test UAS — Auth, Buku, Anggota, & RBAC", () => {
  it("register (201), tolak role pada register (400), profil /api/auth/me (200), dan login salah (401)", async () => {
    const regBad = await kirim("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nama: "Test Role",
        nim: "240160229991",
        email: "bad@perpus.test",
        password: "Password123",
        role: "staf",
      }),
    });
    assert.equal(regBad.status, 400);
    assert.equal(regBad.body.code, "VALIDATION_ERROR");

    const regOk = await kirim("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nama: "Mahasiswa Baru",
        nim: "240160229992",
        email: "baru@perpus.test",
        password: "Password123",
      }),
    });
    assert.equal(regOk.status, 201);
    assert.equal((regOk.body.data as { role: string }).role, "mahasiswa");
    assert.equal("passwordHash" in (regOk.body.data as object), false);

    const me = await kirim("/api/auth/me", {
      headers: { Authorization: `Bearer ${mhsToken}` },
    });
    assert.equal(me.status, 200);
    assert.equal((me.body.data as { email: string }).email, "sarah@perpus.test");
    assert.equal("passwordHash" in (me.body.data as object), false);

    const badLogin = await kirim("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "sarah@perpus.test", password: "salah" }),
    });
    assert.equal(badLogin.status, 401);
    assert.equal(badLogin.body.code, "UNAUTHORIZED");
  });

  it("CRUD buku dengan ISBN unik, validasi skema OpenAPI, RBAC, dan JSON rusak/oversized", async () => {
    const postMhs = await kirim("/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${mhsToken}`,
      },
      body: JSON.stringify({
        isbn: "978-0132350884",
        judul: "Clean Code",
        penulis: "Robert Martin",
        tahun: 2008,
        stok: 5,
      }),
    });
    assert.equal(postMhs.status, 403);
    assert.equal(postMhs.body.code, "FORBIDDEN");

    const postDosen = await kirim("/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${dosenToken}`,
      },
      body: JSON.stringify({
        isbn: "978-0132350884",
        judul: "Clean Code",
        penulis: "Robert Martin",
        penerbit: "Prentice Hall",
        tahun: 2008,
        stok: 5,
      }),
    });
    assert.equal(postDosen.status, 201);
    assert.equal(
      cocokSkema(
        dokumenOpenAPI.components.schemas.ResponsBuku,
        postDosen.body,
        dokumenOpenAPI.components.schemas
      ),
      true
    );

    const dupIsbn = await kirim("/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        isbn: "978-0132350884",
        judul: "Lain",
        penulis: "Lain",
        tahun: 2020,
        stok: 1,
      }),
    });
    assert.equal(dupIsbn.status, 409);
    assert.equal(dupIsbn.body.code, "CONFLICT");

    const badJson = await kirim("/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: "{broken",
    });
    assert.equal(badJson.status, 400);

    const bigBody = await kirim("/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({ judul: "A".repeat(120_000) }),
    });
    assert.equal(bigBody.status, 413);
  });
});

describe("Integration Test UAS — Transaksi Peminjaman & Pengembalian Atomik", () => {
  it("memproses peminjaman (stok berkurang), menolak jika stok kurang (409), filter mahasiswa, dan pengembalian (stok pulih)", async () => {
    const bukuRes = await kirim("/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        isbn: "978-0134757599",
        judul: "Refactoring",
        penulis: "Martin Fowler",
        tahun: 2018,
        stok: 3,
      }),
    });
    const bukuId = (bukuRes.body.data as { id: number }).id;

    const angSarah = await kirim("/api/anggota", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        nim: "240160221057",
        nama: "Sarah Azkiya",
        jurusan: "Sistem Informasi",
        email: "sarah@perpus.test",
      }),
    });
    const sarahId = (angSarah.body.data as { id: number }).id;

    const angLain = await kirim("/api/anggota", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        nim: "240160221036",
        nama: "Raihan Anugrah Pratama",
        jurusan: "Sistem Informasi",
        email: "raihan@perpus.test",
      }),
    });
    const raihanId = (angLain.body.data as { id: number }).id;

    // Mahasiswa tidak boleh mencatat transaksi peminjaman
    const pinjamMhs = await kirim("/api/peminjaman", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${mhsToken}`,
      },
      body: JSON.stringify({ bukuId, anggotaId: sarahId, jumlah: 1 }),
    });
    assert.equal(pinjamMhs.status, 403);

    // Pinjam 2 eksemplar untuk Sarah -> stok 3 menjadi 1
    const pinjamOk = await kirim("/api/peminjaman", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({ bukuId, anggotaId: sarahId, jumlah: 2, lamaHari: 7 }),
    });
    assert.equal(pinjamOk.status, 201);
    const peminjamanId = (pinjamOk.body.data as { id: number }).id;

    const cekBuku1 = await kirim(`/api/buku/${bukuId}`);
    assert.equal((cekBuku1.body.data as { stok: number }).stok, 1);

    // Pinjam 2 eksemplar untuk Raihan -> stok tersisa 1 -> harus ditolak 409 CONFLICT
    const pinjamKurang = await kirim("/api/peminjaman", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({ bukuId, anggotaId: raihanId, jumlah: 2 }),
    });
    assert.equal(pinjamKurang.status, 409);
    assert.equal(pinjamKurang.body.code, "CONFLICT");

    // Mahasiswa hanya melihat transaksinya sendiri
    const listMhs = await kirim("/api/peminjaman", {
      headers: { Authorization: `Bearer ${mhsToken}` },
    });
    assert.equal(listMhs.status, 200);
    assert.equal((listMhs.body.data as unknown[]).length, 1);

    // Kembalikan buku -> stok 1 kembali menjadi 3
    const kembali = await kirim(`/api/peminjaman/${peminjamanId}/kembali`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${stafToken}` },
    });
    assert.equal(kembali.status, 200);
    assert.equal((kembali.body.data as { status: string }).status, "DIKEMBALIKAN");

    const cekBuku2 = await kirim(`/api/buku/${bukuId}`);
    assert.equal((cekBuku2.body.data as { stok: number }).stok, 3);

    // Pengembalian ulang transaksi yang sama ditolak 409 CONFLICT
    const kembaliUlang = await kirim(`/api/peminjaman/${peminjamanId}/kembali`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${stafToken}` },
    });
    assert.equal(kembaliUlang.status, 409);
    assert.equal(kembaliUlang.body.code, "CONFLICT");
  });
});

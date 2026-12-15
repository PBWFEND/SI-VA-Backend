/**
 * Latihan Individu Pertemuan 13 — Testing REST API (§19)
 * Mahasiswa: Sarah Azkiya (NIM: 240160221057)
 */
import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Server } from "node:http";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
process.env.NODE_ENV = "test";
process.env.LOG_LEVEL = "error";
process.env.DATABASE_URL = `file:${path.resolve(
  __dirname,
  "../../Tugas-Test-Suite/prisma/dev.db"
)}`;
process.env.JWT_SECRET =
  "sarah-azkiya-p13-latihan-jwt-secret-minimal-32-characters";

const { prisma } = await import("../../Tugas-Test-Suite/client.ts");
const {
  mulaiApp,
  hentikanApp,
  resetDatabase,
  seedUsersDanAmbilToken,
  kirim,
} = await import("../../Tugas-Test-Suite/tests/helpers.ts");

let server: Server;
let baseUrl = "";
let stafToken = "";

before(async () => {
  const started = await mulaiApp();
  server = started.server;
  baseUrl = started.baseUrl;
});

beforeEach(async () => {
  await resetDatabase();
  const tokens = await seedUsersDanAmbilToken(baseUrl);
  stafToken = tokens.stafToken;
});

after(async () => {
  await hentikanApp(server);
  await prisma.$disconnect();
});

describe("Latihan Individu P13 (§19)", () => {
  it("1. DELETE /api/buku/:id mengembalikan 204 untuk data ada dan 404 untuk data hilang", async () => {
    const post = await kirim(baseUrl, "/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        judul: "Buku Hapus",
        penulis: "Sarah Azkiya",
        tahun: 2024,
        stok: 2,
      }),
    });
    const id = (post.body.data as { id: number }).id;

    const delOk = await kirim(baseUrl, `/api/buku/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${stafToken}` },
    });
    assert.equal(delOk.status, 204);

    const delMissing = await kirim(baseUrl, `/api/buku/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${stafToken}` },
    });
    assert.equal(delMissing.status, 404);
    assert.equal(delMissing.body.code, "NOT_FOUND");
  });

  it("2. Filter judul bersifat case-insensitive (?judul=clean menemukan Clean Code)", async () => {
    await kirim(baseUrl, "/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        judul: "Clean Architecture",
        penulis: "Robert Martin",
        tahun: 2017,
        stok: 3,
      }),
    });

    const res = await kirim(baseUrl, "/api/buku?judul=CLEAN");
    assert.equal(res.status, 200);
    const list = res.body.data as Array<{ judul: string }>;
    assert.equal(list.length, 1);
    assert.equal(list[0].judul, "Clean Architecture");
  });

  it("3. Assertion memeriksa code CONFLICT bukan kalimat message", async () => {
    await kirim(baseUrl, "/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        judul: "Domain-Driven Design",
        penulis: "Eric Evans",
        tahun: 2003,
        stok: 4,
      }),
    });

    const dup = await kirim(baseUrl, "/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        judul: "domain-driven design",
        penulis: "eric evans",
        tahun: 2003,
        stok: 1,
      }),
    });
    assert.equal(dup.status, 409);
    assert.equal(dup.body.code, "CONFLICT");
  });

  it("4. Judul sepanjang 101 karakter ditolak dengan status 400 VALIDATION_ERROR", async () => {
    const res = await kirim(baseUrl, "/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        judul: "X".repeat(101),
        penulis: "Sarah Azkiya",
        tahun: 2024,
        stok: 1,
      }),
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.code, "VALIDATION_ERROR");
  });

  it("5. Regresi: stok bernilai 0 tetap diterima (stok >= 0)", async () => {
    const res = await kirim(baseUrl, "/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        judul: "Buku Habis Sementara",
        penulis: "Sarah Azkiya",
        tahun: 2024,
        stok: 0,
      }),
    });
    assert.equal(res.status, 201);
    assert.equal((res.body.data as { stok: number }).stok, 0);
  });
});

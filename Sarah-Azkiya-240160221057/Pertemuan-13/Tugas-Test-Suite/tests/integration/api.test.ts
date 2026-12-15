import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import type { Server } from "node:http";
import { prisma } from "../../client.ts";
import {
  hentikanApp,
  kirim,
  mulaiApp,
  resetDatabase,
  seedUsersDanAmbilToken,
} from "../helpers.ts";

let server: Server;
let baseUrl = "";
let stafToken = "";
let mhsToken = "";

before(async () => {
  const started = await mulaiApp();
  server = started.server;
  baseUrl = started.baseUrl;
});

beforeEach(async () => {
  await resetDatabase();
  const tokens = await seedUsersDanAmbilToken(baseUrl);
  stafToken = tokens.stafToken;
  mhsToken = tokens.mahasiswaToken;
});

after(async () => {
  await hentikanApp(server);
  await prisma.$disconnect();
});

describe("Integration Test — /api/health & Kontrak Response", () => {
  it("mengembalikan status 200 dan requestId konsisten dengan header X-Request-Id", async () => {
    const res = await kirim(baseUrl, "/api/health");
    const headerId = res.headers.get("x-request-id") ?? "";
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.match(headerId, /^[0-9a-f-]{36}$/);
    assert.equal(res.body.requestId, headerId);
  });

  it("mengembalikan 404 NOT_FOUND dan requestId untuk endpoint tidak dikenal", async () => {
    const res = await kirim(baseUrl, "/api/tidak-ada");
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, "NOT_FOUND");
    assert.equal(res.body.requestId, res.headers.get("x-request-id"));
  });
});

describe("Integration Test — /api/buku (Positif & Negatif)", () => {
  it("[Positif] membuat buku baru (201), mengambil detail (200), filter case-insensitive, update (200), dan delete (204)", async () => {
    const post = await kirim(baseUrl, "/api/buku", {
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
    assert.equal(post.status, 201);
    assert.equal(post.body.success, true);
    const created = post.body.data as { id: number; judul: string; stok: number };
    assert.equal(created.judul, "Clean Code");
    assert.equal(created.stok, 5);

    const detail = await kirim(baseUrl, `/api/buku/${created.id}`);
    assert.equal(detail.status, 200);
    assert.equal((detail.body.data as { id: number }).id, created.id);

    const filter = await kirim(baseUrl, "/api/buku?judul=clean&minStok=3");
    assert.equal(filter.status, 200);
    const daftar = filter.body.data as Array<{ judul: string }>;
    assert.equal(daftar.length, 1);
    assert.equal(daftar[0].judul, "Clean Code");

    const patch = await kirim(baseUrl, `/api/buku/${created.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({ stok: 8 }),
    });
    assert.equal(patch.status, 200);
    assert.equal((patch.body.data as { stok: number }).stok, 8);

    const del = await kirim(baseUrl, `/api/buku/${created.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${stafToken}` },
    });
    assert.equal(del.status, 204);
  });

  it("[Negatif] menolak input kosong & judul > 100 karakter dengan 400 VALIDATION_ERROR dan details", async () => {
    const emptyRes = await kirim(baseUrl, "/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({ judul: "", penulis: "" }),
    });
    assert.equal(emptyRes.status, 400);
    assert.equal(emptyRes.body.code, "VALIDATION_ERROR");
    assert.deepEqual(emptyRes.body.details, [
      "judul wajib diisi",
      "penulis wajib diisi",
    ]);

    const longRes = await kirim(baseUrl, "/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        judul: "B".repeat(101),
        penulis: "Sarah Azkiya",
        stok: 2,
      }),
    });
    assert.equal(longRes.status, 400);
    assert.equal(longRes.body.code, "VALIDATION_ERROR");
  });

  it("[Negatif] menolak duplikat buku (409 CONFLICT), JSON rusak (400), dan ID non-angka/hilang (400/404)", async () => {
    await kirim(baseUrl, "/api/buku", {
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

    const dup = await kirim(baseUrl, "/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        judul: "clean code",
        penulis: "robert martin",
        tahun: 2008,
        stok: 1,
      }),
    });
    assert.equal(dup.status, 409);
    assert.equal(dup.body.code, "CONFLICT");

    const badJson = await kirim(baseUrl, "/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: "{broken",
    });
    assert.equal(badJson.status, 400);
    assert.equal(badJson.body.code, "VALIDATION_ERROR");

    const invalidId = await kirim(baseUrl, "/api/buku/abc");
    assert.equal(invalidId.status, 400);
    assert.equal(invalidId.body.code, "VALIDATION_ERROR");

    const missing = await kirim(baseUrl, "/api/buku/999999");
    assert.equal(missing.status, 404);
    assert.equal(missing.body.code, "NOT_FOUND");
  });
});

describe("Integration Test — /api/anggota (Positif & Negatif)", () => {
  it("[Positif] mendaftarkan anggota baru (201), membaca daftar (200), dan menghapus (204)", async () => {
    const created = await kirim(baseUrl, "/api/anggota", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        nama: "Raihan Anugrah Pratama",
        nim: "240160221036",
        jurusan: "Sistem Informasi",
      }),
    });
    assert.equal(created.status, 201);
    const id = (created.body.data as { id: number }).id;

    const list = await kirim(baseUrl, "/api/anggota", {
      headers: { Authorization: `Bearer ${mhsToken}` },
    });
    assert.equal(list.status, 200);
    assert.equal((list.body.data as unknown[]).length, 1);

    const del = await kirim(baseUrl, `/api/anggota/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${stafToken}` },
    });
    assert.equal(del.status, 204);
  });

  it("[Negatif] menolak akses mahasiswa (403 FORBIDDEN) dan NIM duplikat (409 CONFLICT)", async () => {
    const forbidden = await kirim(baseUrl, "/api/anggota", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${mhsToken}`,
      },
      body: JSON.stringify({
        nama: "Yosep Adipura Herdi",
        nim: "240160221048",
        jurusan: "Sistem Informasi",
      }),
    });
    assert.equal(forbidden.status, 403);
    assert.equal(forbidden.body.code, "FORBIDDEN");

    await kirim(baseUrl, "/api/anggota", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        nama: "Yosep Adipura Herdi",
        nim: "240160221048",
        jurusan: "Sistem Informasi",
      }),
    });

    const dup = await kirim(baseUrl, "/api/anggota", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        nama: "Duplikat",
        nim: "240160221048",
        jurusan: "Sistem Informasi",
      }),
    });
    assert.equal(dup.status, 409);
    assert.equal(dup.body.code, "CONFLICT");
  });
});

describe("Integration Test — /api/auth (Positif & Negatif)", () => {
  it("[Positif] register akun baru (201) dan login sukses (200) mengembalikan token", async () => {
    const reg = await kirim(baseUrl, "/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nama: "Pengguna Baru",
        nim: "240160229999",
        email: "baru@perpus.test",
        password: "passwordKuat123",
      }),
    });
    assert.equal(reg.status, 201);
    const user = reg.body.data as Record<string, unknown>;
    assert.equal("passwordHash" in user, false);

    const login = await kirim(baseUrl, "/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "baru@perpus.test",
        password: "passwordKuat123",
      }),
    });
    assert.equal(login.status, 200);
    assert.ok((login.body.data as { token: string }).token);
  });

  it("[Negatif] menolak role pada register publik (400 VALIDATION_ERROR) dan login salah (401 UNAUTHORIZED)", async () => {
    const regRole = await kirim(baseUrl, "/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nama: "Ilegal",
        nim: "240160228888",
        email: "ilegal@perpus.test",
        password: "password123",
        role: "staf",
      }),
    });
    assert.equal(regRole.status, 400);
    assert.equal(regRole.body.code, "VALIDATION_ERROR");

    const badLogin = await kirim(baseUrl, "/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "sarah@perpus.test",
        password: "password-salah",
      }),
    });
    assert.equal(badLogin.status, 401);
    assert.equal(badLogin.body.code, "UNAUTHORIZED");
  });
});

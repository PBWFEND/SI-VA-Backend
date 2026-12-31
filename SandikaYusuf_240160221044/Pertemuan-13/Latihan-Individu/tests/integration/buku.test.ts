import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, beforeEach, describe, it } from "node:test";
import { bersihkanToko, hentikanApp, jsonPost, kirim, mulaiApp, sebagaiObjek } from "../helpers.ts";

let server: Server;
let baseUrl: string;

before(async () => {
  const hasil = await mulaiApp();
  server = hasil.server;
  baseUrl = hasil.baseUrl;
});

after(async () => {
  await hentikanApp(server);
});

beforeEach(() => {
  bersihkanToko();
});

const buatBuku = (judul = "Clean Code", stok = 5) =>
  kirim(baseUrl, "/api/buku", jsonPost({ judul, penulis: "Robert Martin", stok }));

describe("GET /health", () => {
  it("mengembalikan 200 dengan X-Request-Id yang cocok", async () => {
    const res = await kirim(baseUrl, "/health");
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 200);
    assert.equal(isi.success, true);
    assert.equal(isi.requestId, res.headers.get("x-request-id"));
  });
});

describe("POST /api/buku", () => {
  it("membuat buku dan mengembalikan 201", async () => {
    const res = await buatBuku();
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 201);
    assert.equal(isi.success, true);
    assert.deepEqual(isi.data, { id: 1, judul: "Clean Code", penulis: "Robert Martin", stok: 5 });
  });

  // Latihan 3: assertion memakai code CONFLICT (bukan teks message)
  it("menolak duplikat dengan 409 dan code CONFLICT", async () => {
    await buatBuku();
    const res = await buatBuku("clean code", 1);
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 409);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "CONFLICT");
  });

  // Latihan 4: batas panjang judul 101 karakter melalui HTTP
  it("menolak judul 101 karakter dengan 400 VALIDATION_ERROR dan details", async () => {
    const res = await buatBuku("A".repeat(101), 1);
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 400);
    assert.equal(isi.code, "VALIDATION_ERROR");
    assert.deepEqual(isi.details, ["judul maksimal 100 karakter"]);
  });

  // Latihan 5: HTTP test stok: 0 diterima
  it("menerima pembuatan buku dengan stok 0", async () => {
    const res = await buatBuku("Buku Stok Nol", 0);
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 201);
    assert.equal((isi.data as { stok: number }).stok, 0);
  });
});

describe("GET /api/buku", () => {
  // Latihan 2: filter judul case-insensitive
  it("memfilter judul tanpa membedakan huruf besar dan kecil", async () => {
    await buatBuku("Clean Code", 5);
    await kirim(baseUrl, "/api/buku", jsonPost({ judul: "Refactoring", penulis: "Martin Fowler", stok: 2 }));

    for (const kata of ["Clean Code", "clean code", "CLEAN CODE"]) {
      const res = await kirim(baseUrl, `/api/buku?judul=${encodeURIComponent(kata)}`);
      const isi = sebagaiObjek(res.body);
      assert.equal(res.status, 200);
      assert.ok(Array.isArray(isi.data));
      assert.equal(isi.data.length, 1);
      assert.equal((isi.data[0] as { judul: string }).judul, "Clean Code");
    }
  });
});

describe("DELETE /api/buku/:id", () => {
  // Latihan 1: 204 tanpa body ketika berhasil dihapus
  it("menghapus buku yang ada dan mengembalikan 204 tanpa body", async () => {
    await buatBuku();
    const res = await kirim(baseUrl, "/api/buku/1", { method: "DELETE" });
    assert.equal(res.status, 204);
    assert.equal(res.text, "");

    const cek = await kirim(baseUrl, "/api/buku/1");
    assert.equal(cek.status, 404);
  });

  // Latihan 1: 404 NOT_FOUND ketika id tidak ada
  it("mengembalikan 404 NOT_FOUND untuk id yang tidak ada", async () => {
    const res = await kirim(baseUrl, "/api/buku/999", { method: "DELETE" });
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 404);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "NOT_FOUND");
  });
});

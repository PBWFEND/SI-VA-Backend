
import assert from "node:assert/strict";
import type { Server } from "node:http";
import {
  after,
  before,
  beforeEach,
  describe,
  it,
} from "node:test";

import {
  bersihkanToko,
  sebagaiObjek,
  hentikanApp,
  jsonPost,
  kirim,
  mulaiApp,
} from "../helpers.ts";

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

const buatBuku = (judul = "Clean Code") =>
  kirim(
    baseUrl,
    "/api/buku",
    jsonPost({
      judul,
      penulis: "Robert Martin",
      stok: 5,
    }),
  );

describe("GET /health", () => {
  it("mengembalikan 200 disertai pengenal request", async () => {
    const balasan = await kirim(baseUrl, "/health");
    const isi = sebagaiObjek(balasan.body);

    assert.equal(balasan.status, 200);
    assert.equal(isi.success, true);

    const headerId =
      balasan.headers.get("x-request-id") ?? "";

    assert.match(headerId, /^[0-9a-f-]{36}$/);
    assert.equal(isi.requestId, headerId);
  });
});

describe("POST /api/buku", () => {
  it("membuat buku dan mengembalikan 201", async () => {
    const balasan = await buatBuku();
    const isi = sebagaiObjek(balasan.body);

    assert.equal(balasan.status, 201);
    assert.equal(isi.success, true);
    assert.equal(isi.message, "Buku dibuat");

    assert.deepEqual(isi.data, {
      id: 1,
      judul: "Clean Code",
      penulis: "Robert Martin",
      stok: 5,
    });

    assert.equal(typeof isi.requestId, "string");
  });

  it("menolak judul lebih dari 100 karakter dengan 400", async () => {
    const balasan = await kirim(
      baseUrl,
      "/api/buku",
      jsonPost({
        judul: "A".repeat(101),
        penulis: "Robert Martin",
        stok: 5,
      }),
    );

    const isi = sebagaiObjek(balasan.body);

    assert.equal(balasan.status, 400);
    assert.equal(isi.code, "VALIDATION_ERROR");
  });

  it("menolak judul dan penulis yang sama dengan 409", async () => {
    await buatBuku();

    const balasan = await kirim(
      baseUrl,
      "/api/buku",
      jsonPost({
        judul: "clean code",
        penulis: "robert martin",
        stok: 1,
      }),
    );

    const isi = sebagaiObjek(balasan.body);

    assert.equal(balasan.status, 409);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "CONFLICT");
  });

  it("mengembalikan 400 dan details untuk body tidak valid", async () => {
    const balasan = await kirim(
      baseUrl,
      "/api/buku",
      jsonPost({
        judul: "",
        penulis: "",
      }),
    );

    const isi = sebagaiObjek(balasan.body);

    assert.equal(balasan.status, 400);
    assert.equal(isi.code, "VALIDATION_ERROR");

    assert.deepEqual(isi.details, [
      "judul wajib diisi",
      "penulis wajib diisi",
    ]);
  });

  it("mengembalikan 400 untuk JSON rusak", async () => {
    const balasan = await kirim(
      baseUrl,
      "/api/buku",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: "{broken",
      },
    );

    const isi = sebagaiObjek(balasan.body);

    assert.equal(balasan.status, 400);
    assert.equal(isi.code, "VALIDATION_ERROR");
  });
});

describe("GET /api/buku", () => {
  it("menyaring judul tanpa membedakan huruf besar dan kecil", async () => {
    await buatBuku("Clean Code");

    const balasan = await kirim(
      baseUrl,
      "/api/buku?judul=clean%20code",
    );

    const isi = sebagaiObjek(balasan.body);

    assert.equal(balasan.status, 200);
    assert.ok(Array.isArray(isi.data));
    assert.equal(isi.data.length, 1);
    assert.equal(
      (isi.data[0] as { judul: string }).judul,
      "Clean Code",
    );
  });

  it("menyaring daftar berdasarkan minStok", async () => {
    await buatBuku("Clean Code");

    await kirim(
      baseUrl,
      "/api/buku",
      jsonPost({
        judul: "Refactoring",
        penulis: "Martin Fowler",
        stok: 1,
      }),
    );

    const balasan = await kirim(
      baseUrl,
      "/api/buku?minStok=3",
    );

    const isi = sebagaiObjek(balasan.body);

    assert.equal(balasan.status, 200);
    assert.ok(Array.isArray(isi.data));
    assert.equal(isi.data.length, 1);

    assert.equal(
      (isi.data[0] as { judul: string }).judul,
      "Clean Code",
    );
  });

  it("menolak minStok bukan bilangan dengan 400", async () => {
    const balasan = await kirim(
      baseUrl,
      "/api/buku?minStok=abc",
    );

    const isi = sebagaiObjek(balasan.body);

    assert.equal(balasan.status, 400);
    assert.equal(isi.code, "VALIDATION_ERROR");
  });
});

describe("GET /api/buku/:id", () => {
  it("mengembalikan detail buku yang dibuat", async () => {
    await buatBuku();

    const balasan = await kirim(
      baseUrl,
      "/api/buku/1",
    );

    const isi = sebagaiObjek(balasan.body);

    assert.equal(balasan.status, 200);

    assert.equal(
      (isi.data as { judul: string }).judul,
      "Clean Code",
    );
  });

  it("mengembalikan 404 untuk id yang tidak ada", async () => {
    const balasan = await kirim(
      baseUrl,
      "/api/buku/999",
    );

    const isi = sebagaiObjek(balasan.body);

    assert.equal(balasan.status, 404);
    assert.equal(isi.code, "NOT_FOUND");
  });

  it("mengembalikan 400 untuk id bukan bilangan", async () => {
    const balasan = await kirim(
      baseUrl,
      "/api/buku/abc",
    );

    const isi = sebagaiObjek(balasan.body);

    assert.equal(balasan.status, 400);
    assert.equal(isi.code, "VALIDATION_ERROR");
  });
});

describe("DELETE /api/buku/:id", () => {
  it("menghapus buku dan mengembalikan 204", async () => {
    await buatBuku();

    const balasan = await kirim(
      baseUrl,
      "/api/buku/1",
      { method: "DELETE" },
    );

    assert.equal(balasan.status, 204);

    const setelahDihapus = await kirim(
      baseUrl,
      "/api/buku/1",
    );

    assert.equal(setelahDihapus.status, 404);
  });

  it("mengembalikan 404 jika buku tidak ditemukan", async () => {
    const balasan = await kirim(
      baseUrl,
      "/api/buku/999",
      { method: "DELETE" },
    );

    const isi = sebagaiObjek(balasan.body);

    assert.equal(balasan.status, 404);
    assert.equal(isi.code, "NOT_FOUND");
  });
});

describe("GET /tidak-ada", () => {
  it("mengembalikan 404 dengan bentuk error yang seragam", async () => {
    const balasan = await kirim(
      baseUrl,
      "/tidak-ada",
    );

    const isi = sebagaiObjek(balasan.body);

    assert.equal(balasan.status, 404);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "NOT_FOUND");
    assert.equal(typeof isi.requestId, "string");
  });
});

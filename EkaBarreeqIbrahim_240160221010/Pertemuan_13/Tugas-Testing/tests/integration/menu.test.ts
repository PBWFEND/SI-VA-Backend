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

const buatMenu = (nama = "Nasi Goreng", kategori = "Makanan", harga = 15000, stok = 5) =>
  kirim(baseUrl, "/api/menu", jsonPost({ nama, kategori, harga, stok }));

describe("GET /health", () => {
  it("mengembalikan 200 disertai X-Request-Id yang cocok", async () => {
    const balasan = await kirim(baseUrl, "/health");
    const isi = sebagaiObjek(balasan.body);
    assert.equal(balasan.status, 200);
    assert.equal(isi.success, true);
    const headerId = balasan.headers.get("x-request-id") ?? "";
    assert.match(headerId, /^[0-9a-f-]{36}$/);
    assert.equal(isi.requestId, headerId);
  });
});

describe("POST /api/menu", () => {
  it("membuat menu dan mengembalikan 201", async () => {
    const balasan = await buatMenu();
    const isi = sebagaiObjek(balasan.body);
    assert.equal(balasan.status, 201);
    assert.equal(isi.success, true);
    assert.deepEqual(isi.data, { id: 1, nama: "Nasi Goreng", kategori: "Makanan", harga: 15000, stok: 5 });
  });

  it("menolak duplikat nama dan kategori (case-insensitive) dengan 409 CONFLICT", async () => {
    await buatMenu();
    const balasan = await buatMenu("nasi goreng", "makanan", 16000, 10);
    const isi = sebagaiObjek(balasan.body);
    assert.equal(balasan.status, 409);
    assert.equal(isi.code, "CONFLICT");
  });

  it("mengembalikan 400 dan details untuk body tidak valid", async () => {
    const balasan = await kirim(baseUrl, "/api/menu", jsonPost({ nama: "", kategori: "", harga: 0 }));
    const isi = sebagaiObjek(balasan.body);
    assert.equal(balasan.status, 400);
    assert.equal(isi.code, "VALIDATION_ERROR");
    assert.ok(Array.isArray(isi.details));
    assert.equal(isi.details.length, 3);
  });

  it("mengembalikan 400 untuk nama sepanjang 101 karakter", async () => {
    const balasan = await buatMenu("x".repeat(101), "Makanan", 10000, 5);
    const isi = sebagaiObjek(balasan.body);
    assert.equal(balasan.status, 400);
    assert.equal(isi.code, "VALIDATION_ERROR");
  });

  it("mengembalikan 400 untuk JSON rusak", async () => {
    const balasan = await kirim(baseUrl, "/api/menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{broken",
    });
    const isi = sebagaiObjek(balasan.body);
    assert.equal(balasan.status, 400);
    assert.equal(isi.code, "VALIDATION_ERROR");
  });
});

describe("GET /api/menu", () => {
  it("mengembalikan daftar kosong pada keadaan awal", async () => {
    const balasan = await kirim(baseUrl, "/api/menu");
    const isi = sebagaiObjek(balasan.body);
    assert.equal(balasan.status, 200);
    assert.ok(Array.isArray(isi.data));
    assert.equal(isi.data.length, 0);
  });

  it("menyaring daftar berdasarkan minStok", async () => {
    await buatMenu("Nasi Goreng", "Makanan", 15000, 5);
    await buatMenu("Es Jeruk", "Minuman", 6000, 1);
    const balasan = await kirim(baseUrl, "/api/menu?minStok=3");
    const isi = sebagaiObjek(balasan.body);
    assert.equal(balasan.status, 200);
    assert.ok(Array.isArray(isi.data));
    assert.equal(isi.data.length, 1);
    assert.equal((isi.data[0] as { nama: string }).nama, "Nasi Goreng");
  });

  it("menyaring nama tanpa membedakan huruf besar/kecil", async () => {
    await buatMenu("Nasi Goreng", "Makanan", 15000, 5);
    await buatMenu("Mie Ayam", "Makanan", 12000, 4);
    const balasan = await kirim(baseUrl, "/api/menu?nama=nasi");
    const isi = sebagaiObjek(balasan.body);
    assert.equal(balasan.status, 200);
    assert.ok(Array.isArray(isi.data));
    assert.equal(isi.data.length, 1);
    assert.equal((isi.data[0] as { nama: string }).nama, "Nasi Goreng");
  });

  it("menolak minStok bukan bilangan dengan 400", async () => {
    const balasan = await kirim(baseUrl, "/api/menu?minStok=abc");
    const isi = sebagaiObjek(balasan.body);
    assert.equal(balasan.status, 400);
    assert.equal(isi.code, "VALIDATION_ERROR");
  });
});

describe("GET /api/menu/:id", () => {
  it("mengembalikan detail menu yang dibuat", async () => {
    await buatMenu();
    const balasan = await kirim(baseUrl, "/api/menu/1");
    const isi = sebagaiObjek(balasan.body);
    assert.equal(balasan.status, 200);
    assert.equal((isi.data as { nama: string }).nama, "Nasi Goreng");
  });

  it("mengembalikan 404 untuk id yang tidak ada", async () => {
    const balasan = await kirim(baseUrl, "/api/menu/999");
    const isi = sebagaiObjek(balasan.body);
    assert.equal(balasan.status, 404);
    assert.equal(isi.code, "NOT_FOUND");
  });

  it("mengembalikan 400 untuk id bukan bilangan", async () => {
    const balasan = await kirim(baseUrl, "/api/menu/abc");
    const isi = sebagaiObjek(balasan.body);
    assert.equal(balasan.status, 400);
    assert.equal(isi.code, "VALIDATION_ERROR");
  });
});

describe("DELETE /api/menu/:id", () => {
  it("menghapus menu yang ada dan mengembalikan 204", async () => {
    await buatMenu();
    const balasan = await kirim(baseUrl, "/api/menu/1", { method: "DELETE" });
    assert.equal(balasan.status, 204);
    const cek = await kirim(baseUrl, "/api/menu/1");
    assert.equal(cek.status, 404);
  });

  it("mengembalikan 404 saat menghapus id yang tidak ada", async () => {
    const balasan = await kirim(baseUrl, "/api/menu/999", { method: "DELETE" });
    const isi = sebagaiObjek(balasan.body);
    assert.equal(balasan.status, 404);
    assert.equal(isi.code, "NOT_FOUND");
  });
});

describe("GET /tidak-ada", () => {
  it("mengembalikan 404 dengan bentuk error yang seragam", async () => {
    const balasan = await kirim(baseUrl, "/tidak-ada");
    const isi = sebagaiObjek(balasan.body);
    assert.equal(balasan.status, 404);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "NOT_FOUND");
    assert.equal(typeof isi.requestId, "string");
  });
});

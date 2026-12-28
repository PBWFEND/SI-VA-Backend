
import test, { before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";

import {
  mulaiApp,
  hentikanApp,
  kirim,
  jsonPost,
  sebagaiObjek,
  bersihkanToko,
} from "../helpers.ts";

let server: Server;
let baseUrl: string;

// Menyalakan server sebelum pengujian
before(async () => {
  const hasil = await mulaiApp();
  server = hasil.server;
  baseUrl = hasil.baseUrl;
});

// Membersihkan database sebelum setiap pengujian
beforeEach(async () => {
  await bersihkanToko();
});

// Menghentikan server setelah seluruh pengujian
after(async () => {
  await hentikanApp(server);
});

// TEST 1: Mengambil seluruh daftar menu
test("GET /menu - berhasil mengambil daftar menu", async () => {
  const response = await kirim(baseUrl, "/menu");
  const body = sebagaiObjek(response.body);

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.ok(Array.isArray(body.data));
});

// TEST 2: ID tidak valid
test("GET /menu/:id - ID tidak valid menghasilkan 400", async () => {
  const response = await kirim(baseUrl, "/menu/abc");
  const body = sebagaiObjek(response.body);

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.message, "ID tidak valid");
});

// TEST 3: Menu tidak ditemukan
test("GET /menu/:id - menu tidak ditemukan menghasilkan 404", async () => {
  const response = await kirim(baseUrl, "/menu/999999");
  const body = sebagaiObjek(response.body);

  assert.equal(response.status, 404);
  assert.equal(body.success, false);
  assert.equal(body.message, "Menu tidak ditemukan");
});

// TEST 4: Berhasil menambahkan menu
test("POST /menu - berhasil menambahkan menu", async () => {
  const response = await kirim(
    baseUrl,
    "/menu",
    jsonPost({
      nama: "Kopi Susu Gula Aren",
      kategori: "Coffee",
      harga: 18000,
      stok: 20,
      tersedia: true,
    }),
  );

  const body = sebagaiObjek(response.body);

  assert.equal(response.status, 201);
  assert.equal(body.success, true);
  assert.equal(body.message, "Menu berhasil ditambahkan");
});

// TEST 5: Nama menu terlalu pendek
test("POST /menu - nama terlalu pendek menghasilkan 400", async () => {
  const response = await kirim(
    baseUrl,
    "/menu",
    jsonPost({
      nama: "AB",
      kategori: "Coffee",
      harga: 15000,
      stok: 10,
    }),
  );

  const body = sebagaiObjek(response.body);

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.message, "Data menu tidak valid");
});

// TEST 6: Harga negatif
test("POST /menu - harga negatif menghasilkan 400", async () => {
  const response = await kirim(
    baseUrl,
    "/menu",
    jsonPost({
      nama: "Americano",
      kategori: "Coffee",
      harga: -15000,
      stok: 10,
    }),
  );

  const body = sebagaiObjek(response.body);

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.message, "Data menu tidak valid");
});

// TEST 7: Berhasil memperbarui menu
test("PATCH /menu/:id - berhasil memperbarui menu", async () => {
  const createResponse = await kirim(
    baseUrl,
    "/menu",
    jsonPost({
      nama: "Americano",
      kategori: "Coffee",
      harga: 15000,
      stok: 10,
      tersedia: true,
    }),
  );

  const createBody = sebagaiObjek(createResponse.body);
  const menu = createBody.data as { id: number };

  const response = await kirim(baseUrl, `/menu/${menu.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ harga: 17000 }),
  });

  const body = sebagaiObjek(response.body);

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.message, "Menu berhasil diperbarui");
});

// TEST 8: Nama menu tidak valid
test("PATCH /menu/:id - nama tidak valid menghasilkan 400", async () => {
  const response = await kirim(baseUrl, "/menu/1", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nama: "AB" }),
  });

  const body = sebagaiObjek(response.body);

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.message, "Nama menu tidak valid");
});

// TEST 9: Menu tidak ditemukan
test("PATCH /menu/:id - menu tidak ditemukan menghasilkan 404", async () => {
  const response = await kirim(baseUrl, "/menu/999999", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ harga: 20000 }),
  });

  const body = sebagaiObjek(response.body);

  assert.equal(response.status, 404);
  assert.equal(body.success, false);
  assert.equal(body.message, "Menu tidak ditemukan");
});

// TEST 10: Berhasil menghapus menu
test("DELETE /menu/:id - berhasil menghapus menu", async () => {
  const createResponse = await kirim(
    baseUrl,
    "/menu",
    jsonPost({
      nama: "Matcha",
      kategori: "Non Coffee",
      harga: 15000,
      stok: 10,
      tersedia: true,
    }),
  );

  const createBody = sebagaiObjek(createResponse.body);
  const menu = createBody.data as { id: number };

  const response = await kirim(baseUrl, `/menu/${menu.id}`, {
    method: "DELETE",
  });

  assert.equal(response.status, 204);

  const checkResponse = await kirim(baseUrl, `/menu/${menu.id}`);

  assert.equal(checkResponse.status, 404);
});

// TEST 11: ID tidak valid
test("DELETE /menu/:id - ID tidak valid menghasilkan 400", async () => {
  const response = await kirim(baseUrl, "/menu/abc", {
    method: "DELETE",
  });

  const body = sebagaiObjek(response.body);

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.message, "ID tidak valid");
});

// TEST 12: Menu tidak ditemukan
test("DELETE /menu/:id - menu tidak ditemukan menghasilkan 404", async () => {
  const response = await kirim(baseUrl, "/menu/999999", {
    method: "DELETE",
  });

  const body = sebagaiObjek(response.body);

  assert.equal(response.status, 404);
  assert.equal(body.success, false);
  assert.equal(body.message, "Menu tidak ditemukan");
});


// TEST 13: Memastikan kontrak respons error
test("GET endpoint tidak ditemukan - memiliki kode error NOT_FOUND", async () => {
  const response = await kirim(baseUrl, "/alamat-tidak-ada");
  const body = sebagaiObjek(response.body);

  assert.equal(response.status, 404);
  assert.equal(body.success, false);
  assert.equal(body.code, "NOT_FOUND");
});


 // TEST 14: Filter nama menu tidak membedakan huruf besar dan kecil
test("GET /menu?nama - pencarian nama tidak case-sensitive", async () => {
  // Membuat menu Americano
  await kirim(
    baseUrl,
    "/menu",
    jsonPost({
      nama: "Americano",
      kategori: "Coffee",
      harga: 15000,
      stok: 10,
      tersedia: true,
    }),
  );

  // Mencari dengan huruf kecil
  const response = await kirim(baseUrl, "/menu?nama=americano");
  const body = sebagaiObjek(response.body);

  const data = body.data as Array<{ nama: string }>;

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.ok(data.some((menu) => menu.nama === "Americano"));
});


test("POST /menu - nama lebih dari 100 karakter menghasilkan 400", async () => {
  const response = await kirim(
    baseUrl,
    "/menu",
    jsonPost({
      nama: "A".repeat(101),
      kategori: "Coffee",
      harga: 15000,
      stok: 10,
    }),
  );

  const body = sebagaiObjek(response.body);

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.message, "Data menu tidak valid");
});

/**
 * Pertemuan 15 — Test integrasi aplikasi yang siap deploy.
 * Tujuan: memeriksa endpoint kesehatan, bentuk error, dan alur resource pada
 *         konfigurasi yang sama dengan proses production.
 * Cara menjalankan: npm test.
 * Contoh pengujian: GET /ready menghasilkan status siap dan header X-Request-Id.
 */

import assert from "node:assert/strict";
import test from "node:test";
import {
  bersihkanToko,
  hentikanApp,
  jsonPost,
  kirim,
  mulaiApp,
  sebagaiObjek,
} from "../helpers.ts";

const { server, baseUrl } = await mulaiApp();

test.after(async () => {
  await hentikanApp(server);
});

test.beforeEach(() => {
  bersihkanToko();
});

test("GET /health menyatakan proses hidup", async () => {
  const hasil = await kirim(baseUrl, "/health");
  const body = sebagaiObjek(hasil.body);
  const data = sebagaiObjek(body.data);

  assert.equal(hasil.status, 200);
  assert.equal(body.success, true);
  assert.equal(data.status, "up");
  assert.match(hasil.headers.get("x-request-id") ?? "", /^[0-9a-f-]{36}$/);
  assert.equal(body.requestId, hasil.headers.get("x-request-id"));
});

test("GET /ready menyatakan instance siap menerima trafik", async () => {
  const hasil = await kirim(baseUrl, "/ready");
  const data = sebagaiObjek(sebagaiObjek(hasil.body).data);

  assert.equal(hasil.status, 200);
  assert.equal(data.status, "siap");
  assert.equal(data.versi, "1.0.0");
});

test("POST /api/buku membuat data dan mengembalikan 201", async () => {
  const hasil = await kirim(
    baseUrl,
    "/api/buku",
    jsonPost({ judul: "Clean Code", penulis: "Robert Martin", stok: 5 }),
  );
  const data = sebagaiObjek(sebagaiObjek(hasil.body).data);

  assert.equal(hasil.status, 201);
  assert.equal(data.id, 1);
  assert.equal(data.judul, "Clean Code");
});

test("GET /api/buku/:id mengembalikan detail", async () => {
  await kirim(baseUrl, "/api/buku", jsonPost({ judul: "Refactoring", penulis: "Martin Fowler" }));
  const hasil = await kirim(baseUrl, "/api/buku/1");
  const data = sebagaiObjek(sebagaiObjek(hasil.body).data);

  assert.equal(hasil.status, 200);
  assert.equal(data.stok, 0);
});

test("GET /api/buku mendukung filter judul dan minStok", async () => {
  await kirim(baseUrl, "/api/buku", jsonPost({ judul: "Clean Code", penulis: "Robert Martin", stok: 5 }));
  await kirim(baseUrl, "/api/buku", jsonPost({ judul: "Clean Architecture", penulis: "Robert Martin", stok: 1 }));

  const hasil = await kirim(baseUrl, "/api/buku?judul=clean&minStok=2");
  const data = sebagaiObjek(hasil.body).data;

  assert.equal(hasil.status, 200);
  assert.equal(Array.isArray(data), true);
  assert.equal((data as unknown[]).length, 1);
});

test("id bukan bilangan menghasilkan 400 dengan details", async () => {
  const hasil = await kirim(baseUrl, "/api/buku/abc");
  const body = sebagaiObjek(hasil.body);

  assert.equal(hasil.status, 400);
  assert.equal(body.code, "VALIDATION_ERROR");
  assert.equal(Array.isArray(body.details), true);
});

test("id tidak ditemukan menghasilkan 404 berkode NOT_FOUND", async () => {
  const hasil = await kirim(baseUrl, "/api/buku/999");
  const body = sebagaiObjek(hasil.body);

  assert.equal(hasil.status, 404);
  assert.equal(body.code, "NOT_FOUND");
});

test("duplikat judul dan penulis menghasilkan 409", async () => {
  const data = { judul: "Clean Code", penulis: "Robert Martin" };
  await kirim(baseUrl, "/api/buku", jsonPost(data));
  const hasil = await kirim(baseUrl, "/api/buku", jsonPost(data));

  assert.equal(hasil.status, 409);
  assert.equal(sebagaiObjek(hasil.body).code, "CONFLICT");
});

test("body tidak valid menghasilkan 400 berisi daftar masalah", async () => {
  const hasil = await kirim(baseUrl, "/api/buku", jsonPost({ judul: "", penulis: "" }));
  const body = sebagaiObjek(hasil.body);

  assert.equal(hasil.status, 400);
  assert.equal((body.details as string[]).length, 2);
});

test("JSON rusak menghasilkan 400 dengan bentuk yang sama", async () => {
  const hasil = await kirim(baseUrl, "/api/buku", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{judul:",
  });

  assert.equal(hasil.status, 400);
  assert.equal(sebagaiObjek(hasil.body).code, "VALIDATION_ERROR");
});

test("endpoint tidak dikenal menghasilkan 404 pada jalur error handler", async () => {
  const hasil = await kirim(baseUrl, "/tidak-ada");
  const body = sebagaiObjek(hasil.body);

  assert.equal(hasil.status, 404);
  assert.equal(body.code, "NOT_FOUND");
  assert.equal(body.requestId, hasil.headers.get("x-request-id"));
});

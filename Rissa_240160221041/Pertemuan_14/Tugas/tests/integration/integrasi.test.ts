/**
 * Pertemuan 14 — Test integrasi untuk endpoint dan dokumentasinya.
 * Tujuan: memastikan kontrak yang ditulis pada OpenAPI sesuai dengan response
 *         nyata, termasuk header, skema, dan status error.
 * Cara menjalankan: npm test.
 * Contoh pengujian: GET /openapi.json menghasilkan dokumen versi 3.1.0.
 */

import assert from "node:assert/strict";
import test from "node:test";
import {
  bersihkanToko,
  sebagaiObjek,
  hentikanApp,
  jsonPost, 
  kirim,
  kirimTeks, 
  mulaiApp,
} from "../helpers.ts";
import { cocokSkema } from "../../src/docs/skema.ts";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";

const { server, baseUrl } = await mulaiApp();

test.after(async () => {
  await hentikanApp(server);
});

test.beforeEach(() => {
  bersihkanToko();
});

/** Membandingkan response dengan skema yang dideklarasikan pada dokumen. */
const sesuaiDokumen = (namaSkema: string, nilai: unknown): boolean =>
  cocokSkema(
    { $ref: `#/components/schemas/${namaSkema}` },
    nilai,
    dokumenOpenAPI.components.schemas,
  );

test("GET /health sesuai dengan skema ResponsSehat", async () => {
  const hasil = await kirim(baseUrl, "/health");
  assert.equal(hasil.status, 200);
  assert.equal(sesuaiDokumen("ResponsSehat", hasil.body), true);
  assert.match(hasil.headers.get("x-request-id") ?? "", /^[0-9a-f-]{36}$/);
});

test("GET /openapi.json menyajikan dokumen yang sama dengan kode", async () => {
  const hasil = await kirim(baseUrl, "/openapi.json");
  assert.equal(hasil.status, 200);
  const dokumen = sebagaiObjek(hasil.body);
  assert.equal(dokumen.openapi, "3.1.0");
  assert.equal(hasil.headers.get("cache-control"), "no-store");
});

test("GET /docs menampilkan endpoint dari dokumen", async () => {
  const hasil = await kirimTeks(baseUrl, "/docs");
  assert.equal(hasil.status, 200);
  assert.match(hasil.teks, /GET \/api\/buku/);
  assert.match(hasil.teks, /\/openapi\.json/);
});

test("POST /api/buku menghasilkan response sesuai skema", async () => {
  const hasil = await kirim(baseUrl, "/api/buku", jsonPost({
    judul: "Clean Code",
    penulis: "Robert Martin",
    stok: 5,
  }));
  assert.equal(hasil.status, 201);
  assert.equal(sesuaiDokumen("ResponsBuku", hasil.body), true);
});

test("POST /api/buku menolak judul kosong sesuai skema error", async () => {
  const hasil = await kirim(baseUrl, "/api/buku", jsonPost({ judul: "", penulis: "Robert Martin" }));
  assert.equal(hasil.status, 400);
  assert.equal(sesuaiDokumen("ResponsError", hasil.body), true);
  const body = sebagaiObjek(hasil.body);
  assert.equal(body.code, "VALIDATION_ERROR");
});

test("POST /api/buku menghasilkan 409 untuk duplikat", async () => {
  const data = jsonPost({ judul: "Clean Code", penulis: "Robert Martin" });
  await kirim(baseUrl, "/api/buku", data);
  const hasil = await kirim(baseUrl, "/api/buku", data);
  assert.equal(hasil.status, 409);
  assert.equal(sebagaiObjek(hasil.body).code, "CONFLICT");
});

test("GET /api/buku dengan filter sesuai dengan skema daftar", async () => {
  await kirim(baseUrl, "/api/buku", jsonPost({ judul: "Clean Code", penulis: "Robert Martin", stok: 5 }));
  const hasil = await kirim(baseUrl, "/api/buku?judul=clean&minStok=3");
  assert.equal(hasil.status, 200);
  assert.equal(sesuaiDokumen("ResponsDaftarBuku", hasil.body), true);
});

test("GET /api/buku menolak minStok bukan bilangan", async () => {
  const hasil = await kirim(baseUrl, "/api/buku?minStok=abc");
  assert.equal(hasil.status, 400);
  assert.equal(sesuaiDokumen("ResponsError", hasil.body), true);
});

test("GET /api/buku/:id menghasilkan detail sesuai skema", async () => {
  await kirim(baseUrl, "/api/buku", jsonPost({ judul: "Clean Code", penulis: "Robert Martin", stok: 5 }));
  const hasil = await kirim(baseUrl, "/api/buku/1");
  assert.equal(hasil.status, 200);
  assert.equal(sesuaiDokumen("ResponsBuku", hasil.body), true);
});

test("GET /api/buku/:id menghasilkan 404 yang terdokumentasi", async () => {
  const hasil = await kirim(baseUrl, "/api/buku/999");
  assert.equal(hasil.status, 404);
  assert.equal(sebagaiObjek(hasil.body).code, "NOT_FOUND");
});

test("GET /api/buku/:id menghasilkan 400 untuk id bukan bilangan", async () => {
  const hasil = await kirim(baseUrl, "/api/buku/abc");
  assert.equal(hasil.status, 400);
  assert.equal(sesuaiDokumen("ResponsError", hasil.body), true);
});

test("requestId pada body sama dengan header X-Request-Id", async () => {
  const hasil = await kirim(baseUrl, "/health");
  const body = sebagaiObjek(hasil.body);
  assert.equal(body.requestId, hasil.headers.get("x-request-id"));
});

test("endpoint yang tidak ditemukan memakai skema error", async () => {
  const hasil = await kirim(baseUrl, "/tidak-ada");
  assert.equal(hasil.status, 404);
  assert.equal(sesuaiDokumen("ResponsError", hasil.body), true);
});
/**
 * Latihan Individu Pertemuan 14 — Test integrasi endpoint dan dokumentasinya.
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

test("GET /docs menampilkan endpoint dari dokumen termasuk DELETE /api/buku/{id}", async () => {
  const hasil = await kirimTeks(baseUrl, "/docs");
  assert.equal(hasil.status, 200);
  assert.match(hasil.teks, /GET \/api\/buku/);
  assert.match(hasil.teks, /DELETE \/api\/buku\/\{id\}/);
  assert.match(hasil.teks, /\/openapi\.json/);
});

test("POST /api/buku menerima data tanpa dan dengan penerbit sesuai skema", async () => {
  const tanpaPenerbit = await kirim(baseUrl, "/api/buku", jsonPost({
    judul: "Clean Code",
    penulis: "Robert Martin",
    stok: 5,
  }));
  assert.equal(tanpaPenerbit.status, 201);
  assert.equal(sesuaiDokumen("ResponsBuku", tanpaPenerbit.body), true);

  const denganPenerbit = await kirim(baseUrl, "/api/buku", jsonPost({
    judul: "Refactoring",
    penulis: "Martin Fowler",
    stok: 3,
    penerbit: "Addison-Wesley",
  }));
  assert.equal(denganPenerbit.status, 201);
  assert.equal(sesuaiDokumen("ResponsBuku", denganPenerbit.body), true);
});

test("POST /api/buku menolak judul kosong sesuai skema error", async () => {
  const hasil = await kirim(baseUrl, "/api/buku", jsonPost({ judul: "", penulis: "Robert Martin" }));
  assert.equal(hasil.status, 400);
  assert.equal(sesuaiDokumen("ResponsError", hasil.body), true);
  assert.equal(sebagaiObjek(hasil.body).code, "VALIDATION_ERROR");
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

test("GET /api/buku/:id menghasilkan detail sesuai skema dan 404 jika tidak ditemukan", async () => {
  await kirim(baseUrl, "/api/buku", jsonPost({ judul: "Clean Code", penulis: "Robert Martin", stok: 5 }));
  const hasil = await kirim(baseUrl, "/api/buku/1");
  assert.equal(hasil.status, 200);
  assert.equal(sesuaiDokumen("ResponsBuku", hasil.body), true);

  const tidakAda = await kirim(baseUrl, "/api/buku/999");
  assert.equal(tidakAda.status, 404);
  assert.equal(sebagaiObjek(tidakAda.body).code, "NOT_FOUND");
});

test("requestId pada body sama dengan header X-Request-Id", async () => {
  const hasil = await kirim(baseUrl, "/health");
  const body = sebagaiObjek(hasil.body);
  assert.equal(body.requestId, hasil.headers.get("x-request-id"));
});

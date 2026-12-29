/**
 * Latihan Individu Pertemuan 14 — Test unit dokumen OpenAPI dan pemeriksa skema (Latihan 1–4, 6).
 */

import assert from "node:assert/strict";
import test from "node:test";
import { cocokSkema, type Skema } from "../../src/docs/skema.ts";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { validasiDataBuku } from "../../src/validation/buku.validation.ts";

const skema = (nama: string): Skema => {
  const hasil = dokumenOpenAPI.components.schemas[nama];
  assert.ok(hasil !== undefined, `Skema ${nama} tidak ditemukan`);
  return hasil;
};

test("contoh Buku sesuai dengan skemanya (termasuk field opsional penerbit)", () => {
  const contoh = skema("Buku").example;
  assert.equal(cocokSkema(skema("Buku"), contoh, dokumenOpenAPI.components.schemas), true);
});

test("skema BukuBaru menolak objek tanpa judul", () => {
  const data = { penulis: "Robert Martin", stok: 5 };
  assert.equal(cocokSkema(skema("BukuBaru"), data, dokumenOpenAPI.components.schemas), false);
});

test("Latihan 1: skema dan validasi menerima buku dengan atau tanpa penerbit opsional", () => {
  const tanpaPenerbit = { judul: "Clean Code", penulis: "Robert Martin", stok: 5 };
  const denganPenerbit = { ...tanpaPenerbit, penerbit: "Prentice Hall" };

  assert.equal(cocokSkema(skema("BukuBaru"), tanpaPenerbit, dokumenOpenAPI.components.schemas), true);
  assert.equal(cocokSkema(skema("BukuBaru"), denganPenerbit, dokumenOpenAPI.components.schemas), true);
  assert.equal(validasiDataBuku(tanpaPenerbit).penerbit, undefined);
  assert.equal(validasiDataBuku(denganPenerbit).penerbit, "Prentice Hall");

  assert.throws(() => validasiDataBuku({ ...tanpaPenerbit, penerbit: "" }));
  assert.throws(() => validasiDataBuku({ ...tanpaPenerbit, penerbit: "p".repeat(81) }));
});

test("Latihan 4: batas panjang judul pada dokumen (maxLength 50) & contoh tetap lulus", () => {
  const dataContoh = skema("BukuBaru").example;
  assert.equal(cocokSkema(skema("BukuBaru"), dataContoh, dokumenOpenAPI.components.schemas), true);

  const judul101 = { judul: "x".repeat(101), penulis: "Robert Martin" };
  assert.equal(cocokSkema(skema("BukuBaru"), judul101, dokumenOpenAPI.components.schemas), false);

  const judul60 = { judul: "x".repeat(60), penulis: "Robert Martin" };
  // Skema dokumen (maxLength: 50) menolak 60 karakter, padahal validasi backend masih 100 karakter
  assert.equal(cocokSkema(skema("BukuBaru"), judul60, dokumenOpenAPI.components.schemas), false);
  assert.equal(validasiDataBuku(judul60).judul.length, 60);
});

test("stok negatif ditolak oleh skema", () => {
  const data = { judul: "Clean Code", penulis: "Robert Martin", stok: -1 };
  assert.equal(cocokSkema(skema("BukuBaru"), data, dokumenOpenAPI.components.schemas), false);
});

test("Latihan 3: contoh ResponsError berkode INTERNAL tetap sesuai dengan skemanya", () => {
  const contoh = skema("ResponsError").example as Record<string, unknown>;
  assert.equal(contoh.code, "INTERNAL");
  assert.equal(cocokSkema(skema("ResponsError"), contoh, dokumenOpenAPI.components.schemas), true);
});

test("Latihan 2: POST /api/buku mendokumentasikan status 429 dengan skema ResponsError", () => {
  const postOperasi = dokumenOpenAPI.paths["/api/buku"]?.post;
  assert.ok(postOperasi !== undefined);
  const resp429 = postOperasi.responses["429"];
  assert.ok(resp429 !== undefined);
  assert.ok(resp429.description.length > 0);
  const contoh429 = resp429.content?.["application/json"]?.example;
  assert.equal(cocokSkema(skema("ResponsError"), contoh429, dokumenOpenAPI.components.schemas), true);
});

test("Latihan 6: DELETE /api/buku/{id} terdokumentasi dengan status 204 dan 404", () => {
  const deleteOperasi = dokumenOpenAPI.paths["/api/buku/{id}"]?.delete;
  assert.ok(deleteOperasi !== undefined);
  assert.ok(deleteOperasi.responses["204"] !== undefined);
  assert.ok(deleteOperasi.responses["404"] !== undefined);
  assert.equal(deleteOperasi.responses["204"].content, undefined);
});

test("rujukan pada ResponsDaftarBuku dapat diselesaikan", () => {
  const contoh = skema("ResponsDaftarBuku").example;
  assert.equal(
    cocokSkema(skema("ResponsDaftarBuku"), contoh, dokumenOpenAPI.components.schemas),
    true,
  );
});

test("setiap operasi memiliki ringkasan dan operationId", () => {
  for (const operasi of Object.values(dokumenOpenAPI.paths)) {
    for (const detail of Object.values(operasi)) {
      assert.ok(detail.summary.length > 0);
      assert.ok(detail.operationId.length > 0);
    }
  }
});

test("setiap respons operasi mencantumkan deskripsi", () => {
  for (const operasi of Object.values(dokumenOpenAPI.paths)) {
    for (const detail of Object.values(operasi)) {
      for (const respons of Object.values(detail.responses)) {
        assert.ok(respons.description.length > 0);
      }
    }
  }
});

test("dokumen memuat path inti yang dipakai client", () => {
  for (const path of ["/health", "/api/buku", "/api/buku/{id}", "/openapi.json", "/docs"]) {
    assert.ok(Object.hasOwn(dokumenOpenAPI.paths, path), `Path ${path} tidak tersedia`);
  }
});

test("nomor versi OpenAPI tercantum", () => {
  assert.equal(dokumenOpenAPI.openapi, "3.1.0");
});

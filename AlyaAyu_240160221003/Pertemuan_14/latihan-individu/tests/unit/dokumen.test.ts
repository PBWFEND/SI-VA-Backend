/**
 * Pertemuan 14 — Test unit untuk dokumen OpenAPI dan pemeriksa skema.
 * Tujuan: membuktikan contoh pada dokumen sesuai dengan skemanya dan setiap
 *         respons yang dipakai client benar-benar tercantum pada kontrak.
 * Cara menjalankan: npm test.
 * Contoh pengujian: skema `BukuBaru` menolak objek tanpa `judul`.
 */

import assert from "node:assert/strict";
import test from "node:test";
import { cocokSkema, type Skema } from "../../src/docs/skema.ts";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";

/** Mengambil skema dari komponen dokumen agar test memakai sumber yang sama. */
const skema = (nama: string): Skema => {
  const hasil = dokumenOpenAPI.components.schemas[nama];
  assert.ok(hasil !== undefined, `Skema ${nama} tidak ditemukan`);
  return hasil;
};

test("contoh Buku sesuai dengan skemanya", () => {
  const contoh = skema("Buku").example;
  assert.equal(cocokSkema(skema("Buku"), contoh, dokumenOpenAPI.components.schemas), true);
});

test("skema BukuBaru menolak objek tanpa judul", () => {
  const data = { penulis: "Robert Martin", stok: 5 };
  assert.equal(cocokSkema(skema("BukuBaru"), data, dokumenOpenAPI.components.schemas), false);
});

test("skema BukuBaru menerima data lengkap dengan maupun tanpa penerbit", () => {
  const tanpaPenerbit = { judul: "Clean Code", penulis: "Robert Martin", stok: 5 };
  const denganPenerbit = { judul: "Clean Code", penulis: "Robert Martin", penerbit: "Prentice Hall", stok: 5 };
  assert.equal(cocokSkema(skema("BukuBaru"), tanpaPenerbit, dokumenOpenAPI.components.schemas), true);
  assert.equal(cocokSkema(skema("BukuBaru"), denganPenerbit, dokumenOpenAPI.components.schemas), true);
  assert.equal(
    cocokSkema(skema("BukuBaru"), { judul: "Clean Code", penulis: "Robert Martin", penerbit: "" }, dokumenOpenAPI.components.schemas),
    false,
  );
});

test("batas panjang judul diberlakukan", () => {
  const data = { judul: "x".repeat(101), penulis: "Robert Martin" };
  assert.equal(cocokSkema(skema("BukuBaru"), data, dokumenOpenAPI.components.schemas), false);
});

test("stok negatif ditolak oleh skema", () => {
  const data = { judul: "Clean Code", penulis: "Robert Martin", stok: -1 };
  assert.equal(cocokSkema(skema("BukuBaru"), data, dokumenOpenAPI.components.schemas), false);
});

test("contoh ResponsError sesuai dengan skemanya", () => {
  const contoh = skema("ResponsError").example;
  assert.equal(cocokSkema(skema("ResponsError"), contoh, dokumenOpenAPI.components.schemas), true);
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

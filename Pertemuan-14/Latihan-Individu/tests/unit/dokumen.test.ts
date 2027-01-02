import test from "node:test";
import assert from "node:assert/strict";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { validasiSkema } from "../../src/docs/skema.ts";

test("Dokumen OpenAPI memiliki versi 3.1.0", () => {
  assert.equal(dokumenOpenAPI.openapi, "3.1.0");
});

test("Dokumen OpenAPI memiliki tiga endpoint utama", () => {
  assert.ok(dokumenOpenAPI.paths["/api/buku"]?.get);
  assert.ok(dokumenOpenAPI.paths["/api/buku"]?.post);
  assert.ok(dokumenOpenAPI.paths["/api/buku/{id}"]?.get);
});

test("Endpoint detail buku memiliki parameter ID", () => {
  const operasi = dokumenOpenAPI.paths["/api/buku/{id}"]?.get;

  assert.ok(operasi);

  const parameterId = operasi.parameters?.find(
    (parameter) => parameter.name === "id"
  );

  assert.ok(parameterId);
  assert.equal(parameterId.in, "path");
  assert.equal(parameterId.required, true);
});

test("Endpoint tambah buku memiliki request body", () => {
  const operasi = dokumenOpenAPI.paths["/api/buku"]?.post;

  assert.ok(operasi);
  assert.ok(operasi.requestBody);
});

test("Dokumen memiliki skema error", () => {
  assert.ok(dokumenOpenAPI.components.schemas.ResponsError);
});

test("Skema error memiliki kode dan pengenal request", () => {
  const skema = dokumenOpenAPI.components.schemas
    .ResponsError as Record<string, unknown>;

  const properti = skema.properties as Record<string, unknown>;

  assert.ok(properti.code);
  assert.ok(properti.requestId);
});

test("Validasi menerima response health yang sesuai", () => {
  const hasil = validasiSkema(
    dokumenOpenAPI,
    "ResponsSehat",
    {
      success: true,
      message: "Server berjalan",
      requestId: "123e4567-e89b-12d3-a456-426614174000",
    }
  );

  assert.equal(hasil.valid, true);
});

test("Validasi menolak response yang tidak memiliki properti wajib", () => {
  const hasil = validasiSkema(
    dokumenOpenAPI,
    "ResponsSehat",
    {
      message: "Server berjalan",
    }
  );

  assert.equal(hasil.valid, false);
});

// Latihan Individu 2
test("Dokumentasi POST buku memiliki response status 429", () => {
  const operasi = dokumenOpenAPI.paths["/api/buku"]?.post;

  assert.ok(operasi);
  assert.ok(operasi.responses["429"]);
});

// Latihan Individu 3
test("Skema error menerima kode INTERNAL", () => {
  const hasil = validasiSkema(
    dokumenOpenAPI,
    "ResponsError",
    {
      success: false,
      code: "INTERNAL",
      message: "Terjadi kesalahan internal server",
      requestId: "123e4567-e89b-12d3-a456-426614174000",
    }
  );

  assert.equal(hasil.valid, true);
});

// Latihan Individu 4
test("Batas maksimal panjang judul buku adalah 50 karakter", () => {
  const skemaBuku = dokumenOpenAPI.components.schemas
    .Buku as Record<string, unknown>;

  const properti = skemaBuku.properties as Record<string, unknown>;
  const judul = properti.judul as Record<string, unknown>;

  assert.equal(judul.maxLength, 50);
});

test("Contoh judul buku pada request body masih sesuai batas maksimal", () => {
  const operasi = dokumenOpenAPI.paths["/api/buku"]?.post;

  assert.ok(operasi);
  assert.ok(operasi.requestBody);

  const media = operasi.requestBody.content["application/json"];
  const contoh = media.example as Record<string, unknown>;

  assert.equal(typeof contoh.judul, "string");
  assert.ok((contoh.judul as string).length <= 50);
});

// Latihan Individu 6
test("Dokumentasi memiliki endpoint DELETE buku", () => {
  const operasi = dokumenOpenAPI.paths["/api/buku/{id}"]?.delete;

  assert.ok(operasi);
  assert.ok(operasi.responses["204"]);
  assert.ok(operasi.responses["404"]);
});

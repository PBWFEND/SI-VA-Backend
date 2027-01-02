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

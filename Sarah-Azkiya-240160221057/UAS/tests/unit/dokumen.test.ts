import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema, selesaikanRef } from "../../src/docs/skema.ts";

describe("Unit Test — Kontrak OpenAPI 3.1 UAS", () => {
  it("dokumen memiliki versi 3.1.0, seluruh endpoint utama, dan components schemas", () => {
    assert.equal(dokumenOpenAPI.openapi, "3.1.0");
    assert.ok(dokumenOpenAPI.paths["/health"]);
    assert.ok(dokumenOpenAPI.paths["/ready"]);
    assert.ok(dokumenOpenAPI.paths["/api/auth/login"]);
    assert.ok(dokumenOpenAPI.paths["/api/buku"]);
    assert.ok(dokumenOpenAPI.paths["/api/buku/{id}"]);
    assert.ok(dokumenOpenAPI.paths["/api/anggota"]);
    assert.ok(dokumenOpenAPI.paths["/api/anggota/{id}"]?.get);
    assert.ok(dokumenOpenAPI.paths["/api/anggota/{id}"]?.delete);
    assert.ok(dokumenOpenAPI.paths["/api/peminjaman"]);
    assert.ok(dokumenOpenAPI.paths["/api/peminjaman/{id}/kembali"]);
  });

  it("semua rujukan $ref dan contoh pada components.schemas valid", () => {
    const schemas = dokumenOpenAPI.components.schemas;
    for (const metodeMap of Object.values(dokumenOpenAPI.paths)) {
      for (const op of Object.values(metodeMap)) {
        const reqSchema = op.requestBody?.content["application/json"]?.schema;
        if (reqSchema?.$ref) assert.ok(selesaikanRef(reqSchema, schemas));
        for (const resp of Object.values(op.responses)) {
          const resSchema = resp.content?.["application/json"]?.schema;
          if (resSchema?.$ref) assert.ok(selesaikanRef(resSchema, schemas));
        }
      }
    }
    for (const [nama, skema] of Object.entries(schemas)) {
      if (skema.example !== undefined) {
        assert.equal(cocokSkema(skema, skema.example, schemas), true, nama);
      }
    }
  });
});

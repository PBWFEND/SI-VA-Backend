import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema, selesaikanRef } from "../../src/docs/skema.ts";

describe("Unit Test — Validasi Kontrak OpenAPI 3.1", () => {
  it("dokumen memiliki versi 3.1.0, info, servers, tags, paths, dan components", () => {
    assert.equal(dokumenOpenAPI.openapi, "3.1.0");
    assert.ok(dokumenOpenAPI.info.title.includes("Perpustakaan"));
    assert.ok(dokumenOpenAPI.servers.length > 0);
    assert.ok(Object.keys(dokumenOpenAPI.paths).length >= 5);
    assert.ok(Object.keys(dokumenOpenAPI.components.schemas).length >= 6);
  });

  it("seluruh rujukan $ref pada paths dan schemas dapat diselesaikan", () => {
    const schemas = dokumenOpenAPI.components.schemas;
    for (const metodeMap of Object.values(dokumenOpenAPI.paths)) {
      for (const operasi of Object.values(metodeMap)) {
        assert.ok(operasi.summary);
        assert.ok(operasi.operationId);
        if (operasi.requestBody) {
          const schema = operasi.requestBody.content["application/json"]?.schema;
          if (schema?.$ref) {
            assert.ok(selesaikanRef(schema, schemas));
          }
        }
        for (const resp of Object.values(operasi.responses)) {
          const schema = resp.content?.["application/json"]?.schema;
          if (schema?.$ref) {
            assert.ok(selesaikanRef(schema, schemas));
          }
        }
      }
    }
  });

  it("contoh pada components.schemas sesuai dengan definisi skemanya (termasuk penerbit opsional & ResponsError)", () => {
    const schemas = dokumenOpenAPI.components.schemas;
    for (const [nama, skema] of Object.entries(schemas)) {
      if (skema.example !== undefined) {
        assert.equal(
          cocokSkema(skema, skema.example, schemas),
          true,
          `Contoh pada skema '${nama}' tidak valid`
        );
      }
    }
  });

  it("batas maxLength pada skema BukuBaru (100) konsisten dengan aturan validasi", () => {
    const bukuBaru = dokumenOpenAPI.components.schemas.BukuBaru;
    assert.equal(bukuBaru.properties?.judul?.maxLength, 100);
    assert.equal(bukuBaru.properties?.penerbit?.maxLength, 80);
  });
});

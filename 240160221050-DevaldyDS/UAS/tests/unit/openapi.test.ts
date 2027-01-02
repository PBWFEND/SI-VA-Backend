import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.js";
import { selesaikanRespons, temukanErrorSkema } from "../../src/docs/skema.js";

describe("Kontrak OpenAPI 3.1", () => {
  it("memuat versi 3.1.0 dan seluruh endpoint inti termasuk /ready", () => {
    assert.equal(dokumenOpenAPI.openapi, "3.1.0");
    for (const path of ["/health", "/ready", "/auth/register", "/auth/login", "/buku", "/buku/{id}", "/openapi.json", "/docs"]) {
      assert.ok(path in dokumenOpenAPI.paths, `Path ${path} wajib ada`);
    }
  });

  it("seluruh example pada components.schemas cocok dengan skemanya", () => {
    for (const [nama, skema] of Object.entries(dokumenOpenAPI.components.schemas)) {
      if (skema.example !== undefined) {
        const errors = temukanErrorSkema(skema, skema.example, dokumenOpenAPI.components.schemas);
        assert.deepEqual(errors, [], `Skema ${nama} gagal validasi example`);
      }
    }
  });

  it("seluruh $ref response dan example pada paths cocok dengan skemanya", () => {
    for (const [path, methods] of Object.entries(dokumenOpenAPI.paths)) {
      for (const [method, op] of Object.entries(methods)) {
        if (!op) continue;
        for (const [status, refResp] of Object.entries(op.responses)) {
          const resp = selesaikanRespons(refResp, dokumenOpenAPI.components.responses);
          assert.ok(resp, `Response ${method.toUpperCase()} ${path} ${status} tidak terpecahkan`);
          const media = resp?.content?.["application/json"];
          if (media && media.example !== undefined) {
            const errors = temukanErrorSkema(media.schema, media.example, dokumenOpenAPI.components.schemas);
            assert.deepEqual(errors, [], `Example gagal di ${method.toUpperCase()} ${path} ${status}`);
          }
        }
      }
    }
  });
});

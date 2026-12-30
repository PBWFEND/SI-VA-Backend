import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { openApiSpec } from "../../src/docs/openapi.ts";

describe("Unit Test — Validasi Struktur OpenAPI P14", () => {
  it("memuat info, servers, tags, paths, components.schemas, dan $ref", () => {
    assert.equal(openApiSpec.openapi, "3.1.0");
    assert.ok(openApiSpec.info.title);
    assert.ok(openApiSpec.servers.length >= 1);
    assert.ok(openApiSpec.tags.length >= 1);
    assert.ok("/api/buku" in openApiSpec.paths);
    assert.ok("/api/buku/{id}" in openApiSpec.paths);
    assert.ok("penerbit" in openApiSpec.components.schemas.BukuBaru.properties);
    assert.ok("429" in openApiSpec.paths["/api/buku"].post.responses);
    assert.ok("delete" in openApiSpec.paths["/api/buku/{id}"]);
  });
});

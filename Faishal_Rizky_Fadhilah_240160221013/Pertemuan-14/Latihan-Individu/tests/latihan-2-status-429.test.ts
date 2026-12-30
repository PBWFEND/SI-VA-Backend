/**
 * Latihan 2 P14 (§19.2):
 * Memverifikasi status 429 terdokumentasi pada POST /api/buku beserta skema ResponsError.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { openApiSpec } from "../../Tugas-Dokumentasi-API-dan-Demo-Integrasi/src/docs/openapi.ts";

describe("P14 Latihan 2 — Status 429 pada POST /api/buku", () => {
  it("POST /api/buku memuat response 429 yang merujuk ResponsError", () => {
    const resp429 = openApiSpec.paths["/api/buku"].post.responses["429"];
    assert.ok(resp429);
    assert.equal(
      resp429.content["application/json"].schema.$ref,
      "#/components/schemas/ResponsError"
    );
  });
});

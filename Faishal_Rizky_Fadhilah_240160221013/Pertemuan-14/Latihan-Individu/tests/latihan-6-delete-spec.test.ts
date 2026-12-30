/**
 * Latihan 6 P14 (§19.6):
 * Memverifikasi dokumentasi endpoint DELETE /api/buku/{id} beserta status 204 dan 404.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { openApiSpec } from "../../Tugas-Dokumentasi-API-dan-Demo-Integrasi/src/docs/openapi.ts";

describe("P14 Latihan 6 — Dokumentasi DELETE /api/buku/{id}", () => {
  it("memuat operasi delete dengan response 204 dan 404", () => {
    const del = openApiSpec.paths["/api/buku/{id}"].delete;
    assert.ok(del);
    assert.ok("204" in del.responses);
    assert.ok("404" in del.responses);
  });
});

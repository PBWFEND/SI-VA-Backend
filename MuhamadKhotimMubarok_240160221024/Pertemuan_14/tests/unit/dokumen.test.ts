/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";

describe("Dokumen OpenAPI RuangLab", () => {
  it("menggunakan versi OpenAPI 3.1.0", () => {
    assert.equal(dokumenOpenAPI.openapi, "3.1.0");
    assert.ok(dokumenOpenAPI.paths["/api/ruang"]);
  });
});

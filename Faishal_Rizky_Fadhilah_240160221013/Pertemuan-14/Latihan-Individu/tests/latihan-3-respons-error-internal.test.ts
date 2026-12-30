/**
 * Latihan 3 P14 (§19.3):
 * Membuktikan skema ResponsError bertipe string terbuka sehingga menerima nilai `INTERNAL`.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { openApiSpec } from "../../Tugas-Dokumentasi-API-dan-Demo-Integrasi/src/docs/openapi.ts";

describe("P14 Latihan 3 — Contoh ResponsError = INTERNAL", () => {
  it("skema ResponsError.properties.code menerima nilai INTERNAL", () => {
    const codeSchema = openApiSpec.components.schemas.ResponsError.properties.code as {
      type: string;
      enum?: string[];
    };
    assert.equal(codeSchema.type, "string");
    const diterima = codeSchema.enum ? codeSchema.enum.includes("INTERNAL") : true;
    assert.equal(diterima, true);
  });
});

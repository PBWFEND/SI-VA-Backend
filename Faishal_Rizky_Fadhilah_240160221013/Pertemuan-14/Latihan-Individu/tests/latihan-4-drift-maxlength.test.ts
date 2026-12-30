/**
 * Latihan 4 P14 (§19.4):
 * Mendeteksi bahaya contract drift apabila maxLength judul di dokumen (50) berbeda dari validasi server (100).
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { openApiSpec } from "../../Tugas-Dokumentasi-API-dan-Demo-Integrasi/src/docs/openapi.ts";

describe("P14 Latihan 4 — Deteksi Contract Drift maxLength", () => {
  it("menunjukkan contoh pendek tetap lolos pada dokumen maxLength=50 tetapi kontrak 50 != server 100", () => {
    const contohJudul = "Kontrak OpenAPI"; // panjang 15
    const docMaxDrift = 50;
    const docMaxAktual = openApiSpec.components.schemas.BukuBaru.properties.judul.maxLength;
    const serverMax = 100;

    assert.ok(contohJudul.length <= docMaxDrift); // contoh pendek tetap lulus!
    assert.notEqual(docMaxDrift, serverMax); // drift berbahaya
    assert.equal(docMaxAktual, serverMax); // dokumen aktual tetap sinkron dengan server
  });
});

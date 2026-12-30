/**
 * Latihan 3 P15 (§19.3):
 * Menguji nilai PORT=70000 dan memverifikasi pesan error yang dihasilkan.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { bacaKonfigurasi } from "../../Tugas-Finalisasi-dan-Deployment/src/config/env.ts";

describe("P15 Latihan 3 — Validasi PORT=70000", () => {
  it("menolak PORT=70000 dengan pesan rentang 1..65535", () => {
    assert.throws(
      () => bacaKonfigurasi({ PORT: "70000" }),
      /PORT tidak valid: "70000" \(harus 1\.\.65535\)/
    );
  });
});

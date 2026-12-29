/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validasiDataRuang } from "../../src/validation/ruang.validation.ts";

describe("validasiDataRuang (UAS)", () => {
  it("lolos untuk data ruang valid", () => {
    const out = validasiDataRuang({ kode: "LAB-RPL", nama: "Lab RPL", gedung: "A", kapasitas: 40, kategori: "LAB" });
    assert.equal(out.kode, "LAB-RPL");
  });
  it("menolak kapasitas tidak positif", () => {
    assert.throws(() => validasiDataRuang({ kode: "LAB-X", nama: "Lab X", gedung: "A", kapasitas: -5, kategori: "LAB" }));
  });
});

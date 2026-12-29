/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validasiDataAlat } from "../../src/validation/alat.validation.ts";

describe("validasiDataAlat (UAS)", () => {
  it("lolos untuk data alat valid", () => {
    const out = validasiDataAlat({ kode: "PRJ-01", nama: "Proyektor Epson", lokasi: "Gudang", jumlahTotal: 5, kategori: "PROYEKTOR" });
    assert.equal(out.kode, "PRJ-01");
  });
  it("menolak jumlahTotal tidak positif", () => {
    assert.throws(() => validasiDataAlat({ kode: "PRJ-X", nama: "Proyektor X", lokasi: "Gudang", jumlahTotal: -2, kategori: "PROYEKTOR" }));
  });
});

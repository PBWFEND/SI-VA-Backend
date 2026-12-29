/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validasiInputAlat } from "../../src/validation/alat.validation.ts";

describe("validasiInputAlat", () => {
  it("menerima input alat yang valid", () => {
    const hasil = validasiInputAlat({
      kode: "PRJ-01",
      nama: "Proyektor Epson",
      lokasi: "Gudang Utama",
      jumlahTotal: 5,
      kategori: "proyektor",
    });
    assert.equal(hasil.kategori, "PROYEKTOR");
    assert.equal(hasil.jumlahTotal, 5);
  });

  it("menolak jumlahTotal 0 atau negatif", () => {
    assert.throws(() =>
      validasiInputAlat({ kode: "PRJ-X", nama: "Proyektor Uji", lokasi: "A", jumlahTotal: 0, kategori: "PROYEKTOR" })
    );
  });

  it("menolak kategori tidak valid", () => {
    assert.throws(() =>
      validasiInputAlat({ kode: "PRJ-X", nama: "Proyektor Uji", lokasi: "A", jumlahTotal: 2, kategori: "MEJA" })
    );
  });
});

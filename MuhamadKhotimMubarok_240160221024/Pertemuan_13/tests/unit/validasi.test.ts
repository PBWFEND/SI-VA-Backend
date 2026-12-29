/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validasiInputRuang } from "../../src/validation/ruang.validation.ts";

describe("validasiInputRuang", () => {
  it("menerima input ruang yang valid", () => {
    const hasil = validasiInputRuang({
      kode: "LAB-RPL",
      nama: "Lab Rekayasa Perangkat Lunak",
      gedung: "Gedung A",
      kapasitas: 40,
      kategori: "lab",
    });
    assert.equal(hasil.kategori, "LAB");
    assert.equal(hasil.kapasitas, 40);
  });

  it("menolak kapasitas 0 atau negatif", () => {
    assert.throws(() =>
      validasiInputRuang({ kode: "LAB-X", nama: "Lab Uji", gedung: "A", kapasitas: 0, kategori: "LAB" })
    );
  });

  it("menolak kategori tidak valid", () => {
    assert.throws(() =>
      validasiInputRuang({ kode: "LAB-X", nama: "Lab Uji", gedung: "A", kapasitas: 20, kategori: "KANTIN" })
    );
  });
});

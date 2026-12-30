/**
 * Latihan 5 P13 (§19.5):
 * Mensimulasikan perubahan sementara aturan stok `> 0` (stok 0 gagal),
 * lalu mengembalikan aturan stok `>= 0` (stok 0 lulus) tanpa merusak kode Tugas.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { validasiBukuBaru } from "../../Tugas-Test-Suite-Endpoint-Utama/src/validation/buku.validation.ts";

const validasiSementaraStokLebihDariNol = (stok: number) =>
  Number.isInteger(stok) && stok > 0;

describe("P13 Latihan 5 — Mutasi Aturan Stok > 0 vs >= 0", () => {
  it("aturan sementara stok > 0 menolak stok 0, aturan asli >= 0 menerima stok 0", () => {
    assert.equal(validasiSementaraStokLebihDariNol(0), false);
    const asli = validasiBukuBaru({ judul: "Buku Stok Nol", penulis: "Faishal", stok: 0 });
    assert.equal(asli.details.length, 0);
  });
});

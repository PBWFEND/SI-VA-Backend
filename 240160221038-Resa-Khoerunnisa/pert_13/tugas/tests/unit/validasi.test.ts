
/**
 * Pertemuan 13 — Test unit untuk fungsi validasi menu.
 * Tujuan: memeriksa aturan validasi data menu tanpa server,
 *         database, atau jaringan.
 * Cara menjalankan: npm test.
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { AppError } from "../../src/errors/app-error.ts";
import { validasiDataMenu } from "../../src/validation/menu.validation.ts";

describe("validasiDataMenu", () => {
  it("menerima data menu lengkap dan membuang spasi teks", () => {
    const hasil = validasiDataMenu({
      nama: "  Kopi Susu Gula Aren  ",
      kategori: " Coffee ",
      harga: 18000,
      stok: 20,
      tersedia: true,
    });

    assert.deepEqual(hasil, {
      nama: "Kopi Susu Gula Aren",
      kategori: "Coffee",
      harga: 18000,
      stok: 20,
      tersedia: true,
    });
  });

  it("menerima stok nol", () => {
    const hasil = validasiDataMenu({
      nama: "Americano",
      kategori: "Coffee",
      harga: 15000,
      stok: 0,
    });

    assert.equal(hasil.stok, 0);
  });

  it("mengumpulkan beberapa kesalahan dalam satu AppError", () => {
    assert.throws(
      () => validasiDataMenu({
        nama: "",
        kategori: "",
        harga: -1000,
        stok: -1,
      }),
      (galat: unknown) => {
        assert.ok(galat instanceof AppError);
        assert.equal(galat.statusCode, 400);
        assert.equal(galat.code, "VALIDATION_ERROR");
        assert.deepEqual(galat.details, [
          "Nama menu minimal 3 karakter",
          "Kategori wajib diisi",
          "Harga harus berupa bilangan positif",
          "Stok tidak boleh negatif",
        ]);
        return true;
      },
    );
  });

  it("menolak nama menu kurang dari 3 karakter", () => {
    assert.throws(
      () => validasiDataMenu({
        nama: "AB",
        kategori: "Coffee",
        harga: 15000,
        stok: 10,
      }),
      (galat: unknown) => galat instanceof AppError,
    );
  });

  it("menolak harga nol", () => {
    assert.throws(
      () => validasiDataMenu({
        nama: "Americano",
        kategori: "Coffee",
        harga: 0,
        stok: 10,
      }),
      (galat: unknown) => galat instanceof AppError,
    );
  });

  it("menolak stok negatif", () => {
    assert.throws(
      () => validasiDataMenu({
        nama: "Matcha",
        kategori: "Non Coffee",
        harga: 15000,
        stok: -1,
      }),
      (galat: unknown) => galat instanceof AppError,
    );
  });

  it("menolak status tersedia yang bukan boolean", () => {
    assert.throws(
      () => validasiDataMenu({
        nama: "Matcha",
        kategori: "Non Coffee",
        harga: 15000,
        stok: 10,
        tersedia: "ya",
      }),
      (galat: unknown) => galat instanceof AppError,
    );
  });

  it("menolak data yang bukan objek", () => {
    assert.throws(
      () => validasiDataMenu(["bukan objek"]),
      (galat: unknown) => galat instanceof AppError,
    );
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../../src/errors/app-error.ts";
import { validasiDataMenu, validasiFilter } from "../../src/validation/menu.validation.ts";

describe("validasiDataMenu", () => {
  it("menerima data lengkap dan membuang spasi di sekitar teks", () => {
    const hasil = validasiDataMenu({ nama: "  Nasi Goreng  ", kategori: " Makanan ", harga: 15000, stok: 20 });
    assert.deepEqual(hasil, { nama: "Nasi Goreng", kategori: "Makanan", harga: 15000, stok: 20 });
  });

  it("menerima stok nol (penjaga regresi aturan stok >= 0)", () => {
    const hasil = validasiDataMenu({ nama: "Es Teh", kategori: "Minuman", harga: 5000, stok: 0 });
    assert.equal(hasil.stok, 0);
  });

  it("memakai stok nol ketika field stok tidak dikirim", () => {
    const hasil = validasiDataMenu({ nama: "Mie Ayam", kategori: "Makanan", harga: 12000 });
    assert.equal(hasil.stok, 0);
  });

  it("mengumpulkan beberapa kesalahan dalam satu AppError", () => {
    assert.throws(
      () => validasiDataMenu({ nama: "", kategori: "", harga: -100 }),
      (galat: unknown) => {
        assert.ok(galat instanceof AppError);
        assert.equal(galat.statusCode, 400);
        assert.equal(galat.code, "VALIDATION_ERROR");
        assert.deepEqual(galat.details, ["nama wajib diisi", "kategori wajib diisi", "harga harus berupa bilangan bulat positif"]);
        return true;
      },
    );
  });

  it("menolak nama sepanjang 101 karakter", () => {
    assert.throws(
      () => validasiDataMenu({ nama: "a".repeat(101), kategori: "Makanan", harga: 10000 }),
      (galat: unknown) => galat instanceof AppError && galat.code === "VALIDATION_ERROR",
    );
  });

  it("menolak stok negatif", () => {
    assert.throws(
      () => validasiDataMenu({ nama: "Bakso", kategori: "Makanan", harga: 14000, stok: -1 }),
      (galat: unknown) => galat instanceof AppError,
    );
  });

  it("menolak body yang bukan objek", () => {
    assert.throws(() => validasiDataMenu(["bukan objek"]), (galat: unknown) => galat instanceof AppError);
  });
});

describe("validasiFilter", () => {
  it("menerima minStok berupa teks bilangan", () => {
    assert.deepEqual(validasiFilter({ minStok: "3" }), { minStok: 3 });
  });

  it("menolak minStok yang bukan bilangan", () => {
    assert.throws(() => validasiFilter({ minStok: "abc" }), (galat: unknown) => galat instanceof AppError);
  });

  it("menolak nama yang berupa array", () => {
    assert.throws(() => validasiFilter({ nama: ["a", "b"] }), (galat: unknown) => galat instanceof AppError);
  });
});

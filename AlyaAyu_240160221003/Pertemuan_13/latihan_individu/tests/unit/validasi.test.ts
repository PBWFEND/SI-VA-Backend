import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../../src/errors/app-error.ts";
import { validasiDataBuku, validasiFilter } from "../../src/validation/buku.validation.ts";

describe("validasiDataBuku", () => {
  it("menerima data lengkap dan membuang spasi di sekitar teks", () => {
    const hasil = validasiDataBuku({
      judul: "  Clean Code  ",
      penulis: " Robert Martin ",
      stok: 5,
    });

    assert.deepEqual(hasil, { judul: "Clean Code", penulis: "Robert Martin", stok: 5 });
  });

  it("memakai stok nol ketika `field` stok tidak dikirim dan menerima stok 0 eksplisit", () => {
    const hasilDefault = validasiDataBuku({ judul: "Clean Code", penulis: "Robert Martin" });
    assert.equal(hasilDefault.stok, 0);

    const hasilNol = validasiDataBuku({ judul: "Clean Code", penulis: "Robert Martin", stok: 0 });
    assert.equal(hasilNol.stok, 0);
  });

  it("mengumpulkan beberapa kesalahan dalam satu AppError", () => {
    assert.throws(
      () => validasiDataBuku({ judul: "", penulis: "" }),
      (galat: unknown) => {
        assert.ok(galat instanceof AppError);
        assert.equal(galat.statusCode, 400);
        assert.equal(galat.code, "VALIDATION_ERROR");
        assert.deepEqual(galat.details, ["judul wajib diisi", "penulis wajib diisi"]);
        return true;
      },
    );
  });

  it("menolak judul sepanjang 101 karakter dengan kode VALIDATION_ERROR", () => {
    assert.throws(
      () =>
        validasiDataBuku({
          judul: "A".repeat(101),
          penulis: "Robert Martin",
          stok: 1,
        }),
      (galat: unknown) => {
        assert.ok(galat instanceof AppError);
        assert.equal(galat.statusCode, 400);
        assert.equal(galat.code, "VALIDATION_ERROR");
        assert.deepEqual(galat.details, ["judul maksimal 100 karakter"]);
        return true;
      },
    );
  });

  it("menolak stok negatif", () => {
    assert.throws(
      () => validasiDataBuku({ judul: "Clean Code", penulis: "Robert Martin", stok: -1 }),
      (galat: unknown) => galat instanceof AppError,
    );
  });

  it("menolak body yang bukan objek", () => {
    assert.throws(
      () => validasiDataBuku(["bukan objek"]),
      (galat: unknown) => galat instanceof AppError,
    );
  });
});

describe("validasiFilter", () => {
  it("menerima minStok berupa teks bilangan", () => {
    assert.deepEqual(validasiFilter({ minStok: "3" }), { minStok: 3 });
  });

  it("menolak minStok yang bukan bilangan", () => {
    assert.throws(
      () => validasiFilter({ minStok: "abc" }),
      (galat: unknown) => galat instanceof AppError,
    );
  });

  it("menolak judul yang berupa array", () => {
    assert.throws(
      () => validasiFilter({ judul: ["a", "b"] }),
      (galat: unknown) => galat instanceof AppError,
    );
  });
});

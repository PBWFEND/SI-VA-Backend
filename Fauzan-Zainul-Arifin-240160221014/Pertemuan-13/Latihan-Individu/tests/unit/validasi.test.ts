import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../../src/errors/app-error.ts";
import { validasiDataBuku, validasiFilter } from "../../src/validation/buku.validation.ts";

describe("validasiDataBuku", () => {
  it("menerima data lengkap dan membuang spasi", () => {
    const hasil = validasiDataBuku({ judul: "  Clean Code  ", penulis: " Robert Martin ", stok: 5 });
    assert.deepEqual(hasil, { judul: "Clean Code", penulis: "Robert Martin", stok: 5 });
  });

  // Latihan 5: memastikan stok: 0 diterima sesuai aturan awal stok >= 0
  it("menerima stok bernilai 0", () => {
    const hasil = validasiDataBuku({ judul: "Clean Code", penulis: "Robert Martin", stok: 0 });
    assert.equal(hasil.stok, 0);
  });

  // Latihan 4: batas panjang judul 101 karakter ditolak
  it("menolak judul dengan panjang 101 karakter", () => {
    assert.throws(
      () => validasiDataBuku({ judul: "A".repeat(101), penulis: "Robert Martin", stok: 1 }),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        assert.equal(err.statusCode, 400);
        assert.equal(err.code, "VALIDATION_ERROR");
        assert.deepEqual(err.details, ["judul maksimal 100 karakter"]);
        return true;
      },
    );
  });

  it("menolak stok negatif", () => {
    assert.throws(
      () => validasiDataBuku({ judul: "Clean Code", penulis: "Robert Martin", stok: -1 }),
      (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR",
    );
  });
});

describe("validasiFilter", () => {
  it("menerima minStok berupa teks bilangan", () => {
    assert.deepEqual(validasiFilter({ minStok: "3" }), { minStok: 3 });
  });

  it("menolak minStok bukan bilangan", () => {
    assert.throws(
      () => validasiFilter({ minStok: "abc" }),
      (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR",
    );
  });
});

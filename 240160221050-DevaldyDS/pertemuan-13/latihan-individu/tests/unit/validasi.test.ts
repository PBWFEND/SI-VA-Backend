import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../../src/errors/app-error.js";
import {
  validasiDataBuku,
  validasiFilter,
  validasiId,
} from "../../src/validation/buku.validation.js";

describe("validasiDataBuku", () => {
  it("menerima data lengkap dan membuang spasi di sekitar teks", () => {
    const hasil = validasiDataBuku({
      judul: "  Clean Code  ",
      penulis: " Robert Martin ",
      stok: 5,
    });
    assert.deepEqual(hasil, {
      judul: "Clean Code",
      penulis: "Robert Martin",
      stok: 5,
    });
  });

  it("memakai stok default 0 jika field stok tidak dikirim", () => {
    const hasil = validasiDataBuku({
      judul: "Clean Code",
      penulis: "Robert Martin",
    });
    assert.deepEqual(hasil, {
      judul: "Clean Code",
      penulis: "Robert Martin",
      stok: 0,
    });
  });

  it("menerima stok bernilai 0 sebagai batas bawah yang sah", () => {
    const hasil = validasiDataBuku({
      judul: "Buku Habis",
      penulis: "Robert Martin",
      stok: 0,
    });
    assert.deepEqual(hasil, {
      judul: "Buku Habis",
      penulis: "Robert Martin",
      stok: 0,
    });
  });

  it("mengumpulkan beberapa kesalahan dalam satu AppError", () => {
    assert.throws(
      () => validasiDataBuku({ judul: "", penulis: "" }),
      (galat: unknown) => {
        assert.ok(galat instanceof AppError);
        assert.equal(galat.code, "VALIDATION_ERROR");
        assert.deepEqual(galat.details, [
          "judul wajib diisi",
          "penulis wajib diisi",
        ]);
        return true;
      },
    );
  });

  it("menolak judul sepanjang 101 karakter dengan 400 VALIDATION_ERROR", () => {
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

  it("menerima judul tepat 100 karakter", () => {
    const judul = "A".repeat(100);
    const hasil = validasiDataBuku({
      judul,
      penulis: "Robert Martin",
      stok: 2,
    });
    assert.equal(hasil.judul.length, 100);
  });

  it("menolak stok negatif atau bukan integer", () => {
    for (const stok of [-1, 1.5, "5"]) {
      assert.throws(
        () =>
          validasiDataBuku({
            judul: "Clean Code",
            penulis: "Robert Martin",
            stok,
          }),
        (galat: unknown) => {
          assert.ok(galat instanceof AppError);
          assert.equal(galat.code, "VALIDATION_ERROR");
          return true;
        },
      );
    }
  });

  it("menolak body bukan object JSON", () => {
    assert.throws(
      () => validasiDataBuku(["bukan object"]),
      (galat: unknown) => {
        assert.ok(galat instanceof AppError);
        assert.equal(galat.code, "VALIDATION_ERROR");
        return true;
      },
    );
  });
});

describe("validasiFilter", () => {
  it("menerima minStok berupa teks bilangan", () => {
    assert.deepEqual(validasiFilter({ minStok: "3" }), { minStok: 3 });
  });

  it("menerima filter judul dan merapikan spasi", () => {
    assert.deepEqual(validasiFilter({ judul: "  Clean  " }), {
      judul: "Clean",
    });
  });

  it("mengembalikan objek kosong saat query tidak dikirim", () => {
    assert.deepEqual(validasiFilter({}), {});
  });

  it("menolak minStok bukan bilangan bulat non-negatif", () => {
    for (const nilai of ["abc", "-1", "2.5", ["1", "2"]]) {
      assert.throws(
        () => validasiFilter({ minStok: nilai }),
        (galat: unknown) => {
          assert.ok(galat instanceof AppError);
          assert.equal(galat.code, "VALIDATION_ERROR");
          return true;
        },
      );
    }
  });

  it("menolak query judul berulang berupa array", () => {
    assert.throws(
      () => validasiFilter({ judul: ["a", "b"] }),
      (galat: unknown) => {
        assert.ok(galat instanceof AppError);
        assert.equal(galat.code, "VALIDATION_ERROR");
        return true;
      },
    );
  });
});

describe("validasiId", () => {
  it("mengubah teks bilangan bulat positif menjadi number", () => {
    assert.equal(validasiId("12"), 12);
  });

  it("menolak nol, bilangan negatif, atau teks bukan angka", () => {
    for (const nilai of ["0", "-5", "abc"]) {
      assert.throws(
        () => validasiId(nilai),
        (galat: unknown) => {
          assert.ok(galat instanceof AppError);
          assert.equal(galat.code, "VALIDATION_ERROR");
          return true;
        },
      );
    }
  });
});

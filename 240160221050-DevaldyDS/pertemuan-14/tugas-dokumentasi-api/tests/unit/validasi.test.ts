import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../../src/errors/app-error.js";
import {
  MAX_INT32,
  validasiDataBuku,
  validasiFilterBuku,
  validasiIdBuku,
  validasiUpdateBuku,
} from "../../src/validation/buku.validation.js";

const ambilFieldsError = (galat: unknown): string[] => {
  assert.ok(galat instanceof AppError);
  assert.equal(galat.statusCode, 400);
  assert.equal(galat.code, "VALIDATION_ERROR");
  assert.ok(Array.isArray(galat.details));
  return (galat.details as Array<{ field: string; message: string }>).map(
    (item) => item.field,
  );
};

describe("validasiDataBuku", () => {
  it("menerima data lengkap dan membuang spasi di sekitar teks", () => {
    const hasil = validasiDataBuku({
      judul: "  Clean Code  ",
      penulis: " Robert Martin ",
      tahun: 2008,
      stok: 5,
    });

    assert.deepEqual(hasil, {
      judul: "Clean Code",
      penulis: "Robert Martin",
      tahun: 2008,
      stok: 5,
    });
  });

  it("menerima data tanpa field stok karena bersifat opsional", () => {
    const hasil = validasiDataBuku({
      judul: "Clean Code",
      penulis: "Robert Martin",
      tahun: 2008,
    });

    assert.deepEqual(hasil, {
      judul: "Clean Code",
      penulis: "Robert Martin",
      tahun: 2008,
    });
  });

  it("menerima stok bernilai 0 sebagai batas bawah yang sah", () => {
    const hasil = validasiDataBuku({
      judul: "Clean Code",
      penulis: "Robert Martin",
      tahun: 2008,
      stok: 0,
    });

    assert.deepEqual(hasil, {
      judul: "Clean Code",
      penulis: "Robert Martin",
      tahun: 2008,
      stok: 0,
    });
  });

  it("mengumpulkan beberapa kesalahan validasi dalam satu AppError", () => {
    assert.throws(
      () => validasiDataBuku({ judul: "", penulis: "", tahun: 999, stok: -1 }),
      (galat: unknown) => {
        const fields = ambilFieldsError(galat);
        assert.deepEqual(fields, ["judul", "penulis", "tahun", "stok"]);
        return true;
      },
    );
  });

  it("menolak body bukan objek dan field tidak dikenal", () => {
    assert.throws(
      () => validasiDataBuku(["bukan objek"]),
      (galat: unknown) => {
        assert.deepEqual(ambilFieldsError(galat), ["body"]);
        return true;
      },
    );

    assert.throws(
      () =>
        validasiDataBuku({
          judul: "Clean Code",
          penulis: "Robert Martin",
          tahun: 2008,
          role: "admin",
        }),
      (galat: unknown) => {
        assert.deepEqual(ambilFieldsError(galat), ["body"]);
        return true;
      },
    );
  });

  it("menolak judul melebihi 150 karakter dan stok melebihi batas int32", () => {
    assert.throws(
      () =>
        validasiDataBuku({
          judul: "A".repeat(151),
          penulis: "Robert Martin",
          tahun: 2008,
          stok: MAX_INT32 + 1,
        }),
      (galat: unknown) => {
        assert.deepEqual(ambilFieldsError(galat), ["judul", "stok"]);
        return true;
      },
    );
  });
});

describe("validasiUpdateBuku", () => {
  it("menerima perubahan sebagian field dan merapikan spasi", () => {
    const hasil = validasiUpdateBuku({ judul: "  Refactoring  ", stok: 0 });
    assert.deepEqual(hasil, { judul: "Refactoring", stok: 0 });
  });

  it("menolak body update kosong", () => {
    assert.throws(
      () => validasiUpdateBuku({}),
      (galat: unknown) => {
        assert.deepEqual(ambilFieldsError(galat), ["body"]);
        return true;
      },
    );
  });

  it("menolak field yang tidak diizinkan pada update", () => {
    assert.throws(
      () => validasiUpdateBuku({ harga: 75000 }),
      (galat: unknown) => {
        assert.deepEqual(ambilFieldsError(galat), ["body"]);
        return true;
      },
    );
  });
});

describe("validasiFilterBuku", () => {
  it("mengubah minStok berupa teks bilangan menjadi number", () => {
    assert.deepEqual(validasiFilterBuku({ minStok: "3" }), { minStok: 3 });
  });

  it("mengembalikan objek kosong jika filter minStok tidak dikirim", () => {
    assert.deepEqual(validasiFilterBuku({}), {});
  });

  it("menolak minStok bukan bilangan bulat non-negatif", () => {
    for (const nilai of ["abc", "-1", "3.5", ""]) {
      assert.throws(
        () => validasiFilterBuku({ minStok: nilai }),
        (galat: unknown) => {
          assert.deepEqual(ambilFieldsError(galat), ["minStok"]);
          return true;
        },
      );
    }
  });

  it("menolak query minStok berulang berupa array", () => {
    assert.throws(
      () => validasiFilterBuku({ minStok: ["1", "2"] }),
      (galat: unknown) => {
        assert.deepEqual(ambilFieldsError(galat), ["minStok"]);
        return true;
      },
    );
  });
});

describe("validasiIdBuku", () => {
  it("mengubah teks bilangan bulat positif menjadi number", () => {
    assert.equal(validasiIdBuku("12"), 12);
  });

  it("menolak nol, bilangan negatif, atau teks bukan angka", () => {
    for (const nilai of ["0", "-5", "abc"]) {
      assert.throws(
        () => validasiIdBuku(nilai),
        (galat: unknown) => {
          assert.deepEqual(ambilFieldsError(galat), ["id"]);
          return true;
        },
      );
    }
  });

  it("menolak ID yang melebihi batas integer 32-bit", () => {
    assert.throws(
      () => validasiIdBuku(String(MAX_INT32 + 1)),
      (galat: unknown) => {
        assert.deepEqual(ambilFieldsError(galat), ["id"]);
        return true;
      },
    );
  });
});

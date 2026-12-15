import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../../src/errors/app-error.ts";
import {
  bacaId,
  validasiDataAnggota,
  validasiDataBuku,
  validasiFilter,
} from "../../src/validation/buku.validation.ts";

describe("Unit Test — Fungsi Validasi Perpustakaan", () => {
  it("validasiDataBuku menerima input lengkap dan memangkas spasi", () => {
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

  it("validasiDataBuku menerima stok bernilai 0", () => {
    const hasil = validasiDataBuku({
      judul: "Refactoring",
      penulis: "Martin Fowler",
      tahun: 2018,
      stok: 0,
    });
    assert.equal(hasil.stok, 0);
  });

  it("validasiDataBuku mengumpulkan beberapa kesalahan dalam satu AppError", () => {
    assert.throws(
      () => validasiDataBuku({ judul: "", penulis: "", stok: -1 }),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        assert.equal(err.code, "VALIDATION_ERROR");
        assert.equal(err.statusCode, 400);
        assert.deepEqual(err.details, [
          "judul wajib diisi",
          "penulis wajib diisi",
          "stok harus berupa bilangan bulat non-negatif",
        ]);
        return true;
      }
    );
  });

  it("validasiDataBuku menolak judul melebihi 100 karakter", () => {
    assert.throws(
      () =>
        validasiDataBuku({
          judul: "A".repeat(101),
          penulis: "Sarah Azkiya",
          stok: 1,
        }),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        assert.equal(err.code, "VALIDATION_ERROR");
        assert.deepEqual(err.details, ["judul maksimal 100 karakter"]);
        return true;
      }
    );
  });

  it("validasiFilter menerima minStok string bilangan dan menolak nilai non-numerik", () => {
    assert.deepEqual(validasiFilter({ minStok: "3", judul: " clean " }), {
      minStok: 3,
      judul: "clean",
    });

    assert.throws(
      () => validasiFilter({ minStok: "abc" }),
      (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR"
    );
  });

  it("bacaId dan validasiDataAnggota memvalidasi tipe dan format dengan tepat", () => {
    assert.equal(bacaId("42"), 42);
    assert.throws(
      () => bacaId("abc"),
      (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR"
    );

    const anggota = validasiDataAnggota({
      nama: " Sarah Azkiya ",
      nim: "240160221057",
      jurusan: "Sistem Informasi",
    });
    assert.deepEqual(anggota, {
      nama: "Sarah Azkiya",
      nim: "240160221057",
      jurusan: "Sistem Informasi",
    });
  });
});

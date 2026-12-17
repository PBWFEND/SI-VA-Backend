import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../../src/errors/app-error.ts";
import {
  parsePositiveIntId,
  validasiDataAnggota,
  validasiDataBuku,
  validasiFilterBukuQuery,
  validasiRegister,
} from "../../src/validation/perpustakaan.validation.ts";

describe("Unit Test — Validasi Input Perpustakaan", () => {
  it("menerima data buku lengkap beserta penerbit opsional dan stok 0", () => {
    const hasil = validasiDataBuku({
      judul: "  Clean Code  ",
      penulis: " Robert Martin ",
      penerbit: " Prentice Hall ",
      tahun: 2008,
      stok: 0,
    });
    assert.deepEqual(hasil, {
      judul: "Clean Code",
      penulis: "Robert Martin",
      penerbit: "Prentice Hall",
      tahun: 2008,
      stok: 0,
    });
  });

  it("menolak judul < 3 karakter dan stok negatif dengan VALIDATION_ERROR", () => {
    assert.throws(
      () => validasiDataBuku({ judul: "AB", penulis: "X", tahun: 2024, stok: -1 }),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        assert.equal(err.statusCode, 400);
        assert.equal(err.code, "VALIDATION_ERROR");
        return true;
      }
    );
  });

  it("memvalidasi query minStok dan menolak string bukan angka", () => {
    assert.deepEqual(validasiFilterBukuQuery({ judul: " clean ", minStok: "2" }), {
      judul: "clean",
      minStok: 2,
    });
    assert.throws(() => validasiFilterBukuQuery({ minStok: "abc" }), AppError);
  });

  it("menolak pengiriman field role pada registrasi publik", () => {
    assert.throws(
      () =>
        validasiRegister({
          nim: "240160221032",
          nama: "Nur Octaviani",
          email: "octa@perpus.test",
          password: "password-kuat-123",
          role: "admin",
        }),
      AppError
    );
  });

  it("menolak NIM anggota bukan angka dan ID bukan bilangan bulat positif", () => {
    assert.throws(
      () => validasiDataAnggota({ nama: "Octa", nim: "ABC", jurusan: "SI" }),
      AppError
    );
    assert.throws(() => parsePositiveIntId("0", "ID"), AppError);
  });
});

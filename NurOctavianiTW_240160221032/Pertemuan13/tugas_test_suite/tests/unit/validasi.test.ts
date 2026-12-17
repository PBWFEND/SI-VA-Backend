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

describe("Unit Test — Validasi Sistem Informasi Perpustakaan", () => {
  describe("validasiDataBuku", () => {
    it("menerima data buku lengkap dan memangkas spasi", () => {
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

    it("menerima stok bernilai 0 sebagai batas valid non-negatif (uji regresi)", () => {
      const hasil = validasiDataBuku({
        judul: "Buku Stok Kosong",
        penulis: "Penulis Uji",
        tahun: 2024,
        stok: 0,
      });
      assert.equal(hasil.stok, 0);
    });

    it("menolak judul kurang dari 3 karakter dan stok negatif dengan kode VALIDATION_ERROR", () => {
      assert.throws(
        () =>
          validasiDataBuku({
            judul: "AB",
            penulis: "X",
            tahun: 2024,
            stok: -1,
          }),
        (err: unknown) => {
          assert.ok(err instanceof AppError);
          assert.equal(err.statusCode, 400);
          assert.equal(err.code, "VALIDATION_ERROR");
          assert.ok(Array.isArray(err.details));
          assert.equal((err.details as unknown[]).length, 3);
          return true;
        }
      );
    });
  });

  describe("validasiFilterBukuQuery", () => {
    it("mengubah minStok string bilangan menjadi angka dan memangkas judul", () => {
      const hasil = validasiFilterBukuQuery({ judul: " clean ", minStok: "3" });
      assert.deepEqual(hasil, { judul: "clean", minStok: 3 });
    });

    it("menolak minStok bukan bilangan bulat non-negatif", () => {
      assert.throws(
        () => validasiFilterBukuQuery({ minStok: "abc" }),
        (err: unknown) => {
          assert.ok(err instanceof AppError);
          assert.equal(err.code, "VALIDATION_ERROR");
          return true;
        }
      );
    });
  });

  describe("validasiRegister", () => {
    it("menormalisasi email ke huruf kecil dan menerima NIM 12 digit", () => {
      const hasil = validasiRegister({
        nim: " 240160221032 ",
        nama: " Nur Octaviani ",
        email: " OCTA@Perpus.TEST ",
        password: "password-kuat-123",
      });
      assert.equal(hasil.nim, "240160221032");
      assert.equal(hasil.email, "octa@perpus.test");
    });

    it("menolak pengiriman field role dari registrasi publik", () => {
      assert.throws(
        () =>
          validasiRegister({
            nim: "240160221032",
            nama: "Nur Octaviani",
            email: "octa@perpus.test",
            password: "password-kuat-123",
            role: "admin",
          }),
        (err: unknown) => {
          assert.ok(err instanceof AppError);
          assert.equal(err.code, "VALIDATION_ERROR");
          return true;
        }
      );
    });
  });

  describe("validasiDataAnggota & parsePositiveIntId", () => {
    it("menolak format NIM anggota bukan digit angka", () => {
      assert.throws(
        () =>
          validasiDataAnggota({
            nama: "Nur Octaviani",
            nim: "ABC123",
            jurusan: "Sistem Informasi",
          }),
        (err: unknown) => {
          assert.ok(err instanceof AppError);
          assert.equal(err.code, "VALIDATION_ERROR");
          return true;
        }
      );
    });

    it("menolak parameter ID bukan angka positif", () => {
      assert.throws(
        () => parsePositiveIntId("abc", "ID buku"),
        (err: unknown) => {
          assert.ok(err instanceof AppError);
          assert.equal(err.code, "VALIDATION_ERROR");
          return true;
        }
      );
    });
  });
});

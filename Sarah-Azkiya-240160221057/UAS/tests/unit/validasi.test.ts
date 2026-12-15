import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../../src/errors/app-error.ts";
import {
  bacaId,
  validasiAnggotaBaru,
  validasiBukuBaru,
  validasiFilterBuku,
  validasiPeminjaman,
  validasiRegister,
} from "../../src/validation/perpustakaan.validation.ts";

describe("Unit Test — Validasi Domain Sistem Informasi Perpustakaan", () => {
  it("validasiBukuBaru menerima ISBN valid dan memangkas spasi", () => {
    const hasil = validasiBukuBaru({
      isbn: " 978-0132350884 ",
      judul: "  Clean Code  ",
      penulis: " Robert Martin ",
      penerbit: " Prentice Hall ",
      tahun: 2008,
      stok: 5,
    });
    assert.deepEqual(hasil, {
      isbn: "978-0132350884",
      judul: "Clean Code",
      penulis: "Robert Martin",
      penerbit: "Prentice Hall",
      tahun: 2008,
      stok: 5,
    });
  });

  it("validasiBukuBaru mengumpulkan semua error sekaligus", () => {
    assert.throws(
      () => validasiBukuBaru({ isbn: "123", judul: "", penulis: "", tahun: 900, stok: -1 }),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        assert.equal(err.code, "VALIDATION_ERROR");
        assert.equal((err.details as string[]).length, 5);
        return true;
      }
    );
  });

  it("validasiFilterBuku dan bacaId menolak masukan bukan angka", () => {
    assert.deepEqual(validasiFilterBuku({ minStok: "2", judul: " clean " }), {
      minStok: 2,
      judul: "clean",
    });
    assert.throws(
      () => validasiFilterBuku({ minStok: "abc" }),
      (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR"
    );
    assert.throws(
      () => bacaId("xyz"),
      (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR"
    );
  });

  it("validasiRegister menolak penyertaan field role dan validasiPeminjaman memeriksa rentang jumlah", () => {
    assert.throws(
      () =>
        validasiRegister({
          nama: "Sarah",
          nim: "240160221057",
          email: "sarah@test.id",
          password: "password123",
          role: "staf",
        }),
      (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR"
    );

    const anggota = validasiAnggotaBaru({
      nim: "240160221057",
      nama: "Sarah Azkiya",
      jurusan: "Sistem Informasi",
      email: "sarah@perpus.test",
    });
    assert.equal(anggota.nim, "240160221057");

    const pinjam = validasiPeminjaman({ bukuId: 1, anggotaId: 2, jumlah: 2, lamaHari: 7 });
    assert.deepEqual(pinjam, { bukuId: 1, anggotaId: 2, jumlah: 2, lamaHari: 7 });
  });
});

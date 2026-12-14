import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../../src/errors/app-error.ts";
import { bacaKredensial } from "../../src/validation/auth.validation.ts";
import { bacaIdBuku, normalisasiDanValidasiIsbn, validasiCreateBuku, validasiUpdateBuku } from "../../src/validation/buku.validation.ts";
import { bacaIdAnggota, validasiAnggota } from "../../src/validation/anggota.validation.ts";
import { validasiCreatePeminjaman, validasiPengembalian } from "../../src/validation/peminjaman.validation.ts";

describe("bacaKredensial (Auth validation)", () => {
  it("menerima payload register valid dan menormalisasi email menjadi huruf kecil", () => {
    const hasil = bacaKredensial(
      { nama: "  Alya Ayu  ", email: " Alya@Example.COM ", password: "password123" },
      true,
    );
    assert.deepEqual(hasil, { nama: "Alya Ayu", email: "alya@example.com", password: "password123" });
  });

  it("menolak field role pada registrasi publik dengan VALIDATION_ERROR", () => {
    assert.throws(
      () =>
        bacaKredensial(
          { nama: "Alya", email: "alya@example.com", password: "password123", role: "dosen" },
          true,
        ),
      (galat: unknown) => {
        assert.ok(galat instanceof AppError);
        assert.equal(galat.statusCode, 400);
        assert.equal(galat.code, "VALIDATION_ERROR");
        assert.ok(Array.isArray(galat.details));
        assert.ok(galat.details.includes("role tidak dapat ditentukan melalui registrasi publik"));
        return true;
      },
    );
  });

  it("menolak password di bawah 8 karakter dan email tidak valid", () => {
    assert.throws(
      () => bacaKredensial({ email: "bukan-email", password: "123" }, false),
      (galat: unknown) => {
        assert.ok(galat instanceof AppError);
        assert.equal(galat.code, "VALIDATION_ERROR");
        assert.equal((galat.details as string[]).length, 2);
        return true;
      },
    );
  });
});

describe("validasiCreateBuku, validasiUpdateBuku, dan bacaIdBuku", () => {
  it("menerima data buku lengkap termasuk isbn bernormalisasi dan stok 0", () => {
    const hasil = validasiCreateBuku({
      isbn: "978-0-13-235088-4",
      judul: "  Clean Code ",
      penulis: " Robert Martin ",
      tahun: 2008,
      stok: 0,
    });
    assert.deepEqual(hasil, {
      isbn: "9780132350884",
      judul: "Clean Code",
      penulis: "Robert Martin",
      tahun: 2008,
      stok: 0,
    });
  });

  it("menvalidasi checksum ISBN-13, mengonversi ISBN-10 valid ke ISBN-13, dan menolak ISBN rusak", () => {
    assert.equal(normalisasiDanValidasiIsbn("978 0 13 468599 1"), "9780134685991");
    assert.equal(normalisasiDanValidasiIsbn("0-13-235088-2"), "9780132350884");
    assert.equal(normalisasiDanValidasiIsbn("9780132350889"), null);
    assert.equal(normalisasiDanValidasiIsbn("1234567890123"), null);
    assert.throws(
      () => validasiCreateBuku({ isbn: "9780132350880", judul: "Salah", penulis: "X", tahun: 2020, stok: 1 }),
      (galat: unknown) => galat instanceof AppError && galat.code === "VALIDATION_ERROR",
    );
  });

  it("menolak judul > 100 karakter dan stok negatif", () => {
    assert.throws(
      () => validasiCreateBuku({ judul: "A".repeat(101), penulis: "X", tahun: 2020, stok: -1 }),
      (galat: unknown) => {
        assert.ok(galat instanceof AppError);
        assert.equal(galat.statusCode, 400);
        assert.equal(galat.code, "VALIDATION_ERROR");
        return true;
      },
    );
  });

  it("menolak perubahan field id pada validasiUpdateBuku", () => {
    assert.throws(
      () => validasiUpdateBuku({ id: 99, stok: 3 }),
      (galat: unknown) => galat instanceof AppError && galat.code === "VALIDATION_ERROR",
    );
  });

  it("menolak ID buku non-numerik dan menerima ID positif", () => {
    assert.equal(bacaIdBuku("12"), 12);
    assert.throws(
      () => bacaIdBuku("abc"),
      (galat: unknown) => galat instanceof AppError && galat.code === "VALIDATION_ERROR",
    );
  });
});

describe("validasiAnggota dan bacaIdAnggota", () => {
  it("menerima data anggota valid", () => {
    const hasil = validasiAnggota({ nama: " Alya Ayu ", nim: "240160221003", jurusan: " Sistem Informasi " });
    assert.deepEqual(hasil, { nama: "Alya Ayu", nim: "240160221003", jurusan: "Sistem Informasi" });
  });

  it("menolak field asing pada data anggota", () => {
    assert.throws(
      () => validasiAnggota({ nama: "Alya", nim: "240160221003", jurusan: "SI", role: "admin" }),
      (galat: unknown) => galat instanceof AppError && galat.code === "VALIDATION_ERROR",
    );
  });

  it("menolak ID anggota 0 atau non-numerik", () => {
    assert.equal(bacaIdAnggota("7"), 7);
    assert.throws(
      () => bacaIdAnggota("0"),
      (galat: unknown) => galat instanceof AppError && galat.code === "VALIDATION_ERROR",
    );
  });
});

describe("validasiCreatePeminjaman dan validasiPengembalian", () => {
  it("menolak penggunaId pada body, detail kosong, jumlah nol, bukuId duplikat, dan jatuh tempo lebih awal", () => {
    assert.throws(
      () =>
        validasiCreatePeminjaman({
          anggotaId: 1,
          penggunaId: 99,
          tanggalJatuhTempo: "2026-12-20",
          detail: [{ bukuId: 1, jumlah: 1 }],
        }),
      (galat: unknown) => galat instanceof AppError && galat.code === "VALIDATION_ERROR",
    );

    assert.throws(
      () =>
        validasiCreatePeminjaman({
          anggotaId: 1,
          tanggalPinjam: "2026-12-20",
          tanggalJatuhTempo: "2026-12-10",
          detail: [{ bukuId: 1, jumlah: 0 }, { bukuId: 1, jumlah: 1 }],
        }),
      (galat: unknown) => galat instanceof AppError && galat.code === "VALIDATION_ERROR",
    );

    assert.throws(
      () => validasiPengembalian({ detail: [] }),
      (galat: unknown) => galat instanceof AppError && galat.code === "VALIDATION_ERROR",
    );
  });
});

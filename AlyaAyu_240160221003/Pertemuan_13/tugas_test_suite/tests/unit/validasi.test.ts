import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../../src/errors/app-error.ts";
import { bacaKredensial } from "../../src/validation/auth.validation.ts";
import { bacaIdBuku, validasiCreateBuku, validasiUpdateBuku } from "../../src/validation/buku.validation.ts";
import { bacaIdAnggota, validasiAnggota } from "../../src/validation/anggota.validation.ts";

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
  it("menerima data buku lengkap termasuk stok 0", () => {
    const hasil = validasiCreateBuku({
      judul: "  Clean Code ",
      penulis: " Robert Martin ",
      tahun: 2008,
      stok: 0,
    });
    assert.deepEqual(hasil, { judul: "Clean Code", penulis: "Robert Martin", tahun: 2008, stok: 0 });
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

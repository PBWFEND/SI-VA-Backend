import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../../src/errors/app-error.ts";
import {
  validasiCreateAbsensi,
  validasiFilterAbsensi,
  validasiUpdateAbsensi,
} from "../../src/validation/absensi.validation.ts";
import {
  validasiCreateAnggota,
  validasiUpdateAnggota,
} from "../../src/validation/anggota.validation.ts";
import { validasiLogin, validasiRegister } from "../../src/validation/auth.validation.ts";

describe("validasiRegister", () => {
  it("menerima data registrasi valid dan menormalisasi email lowercase", () => {
    const hasil = validasiRegister({
      nama: "  Khoirunnisa Sholeha  ",
      email: "  KHOIRUNNISA@Organisasi.Test ",
      nim: "240160221018",
      password: "password-kuat-123",
    });
    assert.deepEqual(hasil, {
      nama: "Khoirunnisa Sholeha",
      email: "khoirunnisa@organisasi.test",
      nim: "240160221018",
      password: "password-kuat-123",
    });
  });

  it("menolak field role pada registrasi publik", () => {
    assert.throws(
      () =>
        validasiRegister({
          nama: "Penguji Role",
          email: "role@organisasi.test",
          password: "password-kuat-123",
          role: "admin",
        }),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        assert.equal(err.statusCode, 400);
        assert.equal(err.code, "VALIDATION_ERROR");
        return true;
      },
    );
  });

  it("menolak password kurang dari 8 karakter dan NIM non-angka", () => {
    assert.throws(
      () =>
        validasiRegister({
          nama: "A",
          email: "bukan-email",
          nim: "ABC",
          password: "123",
        }),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        assert.equal(err.code, "VALIDATION_ERROR");
        assert.ok(Array.isArray(err.details) && err.details.length >= 4);
        return true;
      },
    );
  });
});

describe("validasiLogin", () => {
  it("menerima email dan password valid", () => {
    const hasil = validasiLogin({ email: "Admin@Organisasi.Test", password: "secret-password" });
    assert.deepEqual(hasil, { email: "admin@organisasi.test", password: "secret-password" });
  });

  it("menolak body bukan objek JSON", () => {
    assert.throws(
      () => validasiLogin(["bukan-objek"]),
      (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR",
    );
  });
});

describe("validasiAnggota", () => {
  it("menerima pembuatan anggota valid", () => {
    const hasil = validasiCreateAnggota({
      id_anggota: "AGT001",
      nama: " Khoirunnisa Sholeha ",
      nim: "240160221018",
      jabatan: "Sekretaris",
    });
    assert.deepEqual(hasil, {
      id_anggota: "AGT001",
      nama: "Khoirunnisa Sholeha",
      nim: "240160221018",
      jabatan: "Sekretaris",
    });
  });

  it("menolak upaya mengubah id_anggota saat PATCH", () => {
    assert.throws(
      () => validasiUpdateAnggota({ id_anggota: "AGT999", jabatan: "Ketua" }),
      (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR",
    );
  });

  it("menolak nama anggota lebih dari batas maksimal 100 karakter (101 karakter)", () => {
    assert.throws(
      () =>
        validasiCreateAnggota({
          id_anggota: "AGT002",
          nama: "A".repeat(101),
          nim: "240160221031",
          jabatan: "Sekretaris",
        }),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        assert.equal(err.statusCode, 400);
        assert.equal(err.code, "VALIDATION_ERROR");
        return true;
      },
    );
  });
});

describe("validasiAbsensi", () => {
  it("menerima tanggal kalender valid dan status allowlist", () => {
    const hasil = validasiCreateAbsensi({
      id_absensi: "ABS001",
      id_anggota: "AGT001",
      kegiatan: "Rapat Pembahasan LDKM",
      tanggal: "2026-12-20",
      status: "Hadir",
    });
    assert.equal(hasil.status, "Hadir");
    assert.equal(hasil.tanggal, "2026-12-20");
  });

  it("menolak kegiatan lebih dari batas maksimal 120 karakter (121 karakter)", () => {
    assert.throws(
      () =>
        validasiCreateAbsensi({
          id_absensi: "ABS002",
          id_anggota: "AGT001",
          kegiatan: "K".repeat(121),
          tanggal: "2026-12-20",
          status: "Hadir",
        }),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        assert.equal(err.statusCode, 400);
        assert.equal(err.code, "VALIDATION_ERROR");
        return true;
      },
    );
  });

  it("menolak tanggal kalender tidak nyata seperti 2026-02-30", () => {
    assert.throws(
      () =>
        validasiCreateAbsensi({
          id_absensi: "ABS001",
          id_anggota: "AGT001",
          kegiatan: "Rapat Uji",
          tanggal: "2026-02-30",
          status: "Hadir",
        }),
      (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR",
    );
  });

  it("menolak filter status di luar allowlist dan PATCH kosong", () => {
    assert.throws(
      () => validasiFilterAbsensi({ status: "Alpha" }),
      (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR",
    );
    assert.throws(
      () => validasiUpdateAbsensi({}),
      (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR",
    );
  });
});

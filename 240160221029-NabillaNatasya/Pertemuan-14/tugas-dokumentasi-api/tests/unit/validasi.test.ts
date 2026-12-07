import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../../src/errors/app-error.ts";
import {
  BATAS_KETERANGAN_MAKS,
  BATAS_NAMA_MAKS,
  validasiAbsensiBaru,
  validasiAbsensiUpdate,
  validasiId,
  validasiQueryAbsensiParams,
} from "../../src/validation/absensi.validation.ts";

describe("Unit Test Validasi Absensi", () => {
  it("validasiId menerima bilangan bulat positif 32-bit dan menolak input tidak valid", () => {
    assert.equal(validasiId("1"), 1);
    assert.equal(validasiId("42"), 42);
    assert.equal(validasiId("0"), null);
    assert.equal(validasiId("-5"), null);
    assert.equal(validasiId("abc"), null);
    assert.equal(validasiId("999999999999"), null);
  });

  it("validasiAbsensiBaru menerima input valid dan menormalisasi status", () => {
    const hasil = validasiAbsensiBaru({
      nim: "240160221029",
      nama: "  Nabilla Natasya Putri  ",
      tanggal: "2026-12-04",
      status: "hadir",
      keterangan: "  Tepat waktu  ",
    });

    assert.equal(hasil.nim, "240160221029");
    assert.equal(hasil.nama, "Nabilla Natasya Putri");
    assert.equal(hasil.status, "Hadir");
    assert.equal(hasil.keterangan, "Tepat waktu");
    assert.ok(hasil.tanggal instanceof Date);
  });

  it("validasiAbsensiBaru menolak NIM kurang dari 8 digit, status ilegal, dan field tak dikenal", () => {
    assert.throws(
      () =>
        validasiAbsensiBaru({
          nim: "123",
          nama: "Nabilla",
          tanggal: "2026-12-04",
          status: "Hadir",
        }),
      (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR"
    );

    assert.throws(
      () =>
        validasiAbsensiBaru({
          nim: "240160221029",
          nama: "Nabilla",
          tanggal: "2026-12-04",
          status: "Libur",
        }),
      (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR"
    );

    assert.throws(
      () =>
        validasiAbsensiBaru({
          nim: "240160221029",
          nama: "Nabilla",
          tanggal: "2026-12-04",
          status: "Hadir",
          role: "admin",
        }),
      (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR"
    );
  });

  it("validasiAbsensiBaru menolak nama atau keterangan melebihi batas panjang maksimum", () => {
    assert.throws(
      () =>
        validasiAbsensiBaru({
          nim: "240160221029",
          nama: "A".repeat(BATAS_NAMA_MAKS + 1),
          tanggal: "2026-12-04",
          status: "Hadir",
        }),
      (err: unknown) => err instanceof AppError && err.statusCode === 400 && err.code === "VALIDATION_ERROR"
    );

    assert.throws(
      () =>
        validasiAbsensiBaru({
          nim: "240160221029",
          nama: "Nabilla Natasya",
          tanggal: "2026-12-04",
          status: "Hadir",
          keterangan: "B".repeat(BATAS_KETERANGAN_MAKS + 1),
        }),
      (err: unknown) => err instanceof AppError && err.statusCode === 400 && err.code === "VALIDATION_ERROR"
    );
  });

  it("validasiAbsensiUpdate menolak objek kosong dan menerima pembaruan parsial yang valid", () => {
    assert.throws(
      () => validasiAbsensiUpdate({}),
      (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR"
    );

    const hasil = validasiAbsensiUpdate({ status: "sakit", keterangan: "Demam" });
    assert.equal(hasil.status, "Sakit");
    assert.equal(hasil.keterangan, "Demam");
  });

  it("validasiQueryAbsensiParams mendukung filter status case-insensitive", () => {
    const q1 = validasiQueryAbsensiParams({ status: "hadir", nim: "240160221029" });
    assert.equal(q1.status, "Hadir");
    assert.equal(q1.nim, "240160221029");

    const q2 = validasiQueryAbsensiParams({ status: "IZIN" });
    assert.equal(q2.status, "Izin");

    assert.throws(
      () => validasiQueryAbsensiParams({ status: "Cuti" }),
      (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR"
    );
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../../src/errors/AppError.ts";
import { mapPrismaError } from "../../src/errors/prismaErrorMapper.ts";
import {
  MAX_KETERANGAN_LENGTH,
  normalisasiStatusAbsensi,
  STATUS_ABSENSI_VALID,
  validasiIdAbsensi,
  validasiInputPatchAbsensi,
  validasiInputPostAbsensi,
  validasiQueryAbsensi,
} from "../../src/validation/absensiValidation.ts";

describe("Unit Test — Validasi & Error Absensi (Tanpa Server/DB)", () => {
  describe("validasiIdAbsensi()", () => {
    it("menerima string ID bilangan bulat positif dan mengembalikan number", () => {
      assert.equal(validasiIdAbsensi("1"), 1);
      assert.equal(validasiIdAbsensi("25"), 25);
    });

    it("menolak ID nol, negatif, desimal, kosong, atau non-angka dengan VALIDATION_ERROR", () => {
      const invalidIds = ["0", "-3", "1.5", "abc", "", undefined];

      for (const invalid of invalidIds) {
        assert.throws(
          () => validasiIdAbsensi(invalid),
          (err: unknown) => {
            assert.ok(err instanceof AppError);
            assert.equal(err.statusCode, 400);
            assert.equal(err.code, "VALIDATION_ERROR");
            assert.match(err.message, /bilangan bulat positif/i);
            return true;
          }
        );
      }
    });
  });

  describe("normalisasiStatusAbsensi() & validasiQueryAbsensi()", () => {
    it("menormalkan status secara case-insensitive", () => {
      assert.equal(normalisasiStatusAbsensi("hadir"), "Hadir");
      assert.equal(normalisasiStatusAbsensi("IZIN"), "Izin");
      assert.equal(normalisasiStatusAbsensi("  sAkIt "), "Sakit");
      assert.equal(normalisasiStatusAbsensi("Libur"), null);
    });

    it("memvalidasi query kosong dan query valid dengan assert.deepEqual", () => {
      assert.deepEqual(validasiQueryAbsensi({}), {});
      assert.deepEqual(
        validasiQueryAbsensi({ status: "hadir", search: "  praktikum  " }),
        { status: "Hadir", search: "praktikum" }
      );
    });

    it("menolak query status tidak valid dan search melebihi 100 karakter", () => {
      assert.throws(
        () => validasiQueryAbsensi({ status: "Cuti" }),
        (err: unknown) => {
          assert.ok(err instanceof AppError);
          assert.equal(err.statusCode, 400);
          assert.equal(err.code, "VALIDATION_ERROR");
          assert.deepEqual(err.details, {
            field: "status",
            allowedValues: STATUS_ABSENSI_VALID,
          });
          return true;
        }
      );

      assert.throws(
        () => validasiQueryAbsensi({ search: "x".repeat(101) }),
        (err: unknown) => {
          assert.ok(err instanceof AppError);
          assert.equal(err.statusCode, 400);
          assert.equal(err.code, "VALIDATION_ERROR");
          return true;
        }
      );
    });
  });

  describe("validasiInputPostAbsensi()", () => {
    it("mem-parsing input POST yang valid termasuk batas tepat 100 karakter pada keterangan", () => {
      const keterangan100 = "k".repeat(MAX_KETERANGAN_LENGTH);
      const parsed = validasiInputPostAbsensi({
        anggotaId: 1,
        tanggal: "2026-12-08T00:00:00.000Z",
        waktuMasuk: "08:00",
        status: "Hadir",
        keterangan: `  ${keterangan100}  `,
      });

      assert.equal(parsed.anggotaId, 1);
      assert.ok(parsed.tanggal instanceof Date);
      assert.equal(parsed.status, "Hadir");
      assert.equal(parsed.keterangan?.length, 100);
    });

    it("menolak keterangan sepanjang 101 karakter dengan HTTP 400 dan details panjang", () => {
      assert.throws(
        () =>
          validasiInputPostAbsensi({
            anggotaId: 1,
            tanggal: "2026-12-08T00:00:00.000Z",
            status: "Hadir",
            keterangan: "a".repeat(101),
          }),
        (err: unknown) => {
          assert.ok(err instanceof AppError);
          assert.equal(err.statusCode, 400);
          assert.equal(err.code, "VALIDATION_ERROR");
          assert.deepEqual(err.details, {
            field: "keterangan",
            maxLength: 100,
            actualLength: 101,
          });
          return true;
        }
      );
    });

    it("menolak body non-objek, anggotaId tidak valid, atau status di luar daftar", () => {
      assert.throws(() => validasiInputPostAbsensi(null), AppError);
      assert.throws(() => validasiInputPostAbsensi([]), AppError);
      assert.throws(
        () =>
          validasiInputPostAbsensi({
            anggotaId: 0,
            tanggal: "2026-12-08",
            status: "Hadir",
          }),
        AppError
      );
      assert.throws(
        () =>
          validasiInputPostAbsensi({
            anggotaId: 1,
            tanggal: "2026-12-08",
            status: "Bolos",
          }),
        AppError
      );
    });
  });

  describe("validasiInputPatchAbsensi()", () => {
    it("menerima pembaruan parsial yang valid dan menolak objek kosong atau keterangan 101 karakter", () => {
      const parsed = validasiInputPatchAbsensi({ status: "Sakit" });
      assert.deepEqual(parsed, { status: "Sakit" });

      assert.throws(() => validasiInputPatchAbsensi({}), AppError);
      assert.throws(
        () => validasiInputPatchAbsensi({ keterangan: "b".repeat(101) }),
        AppError
      );
    });
  });

  describe("AppError & mapPrismaError()", () => {
    it("membentuk AppError sesuai kontrak status dan kode error", () => {
      const conflictErr = AppError.conflict("Duplikat data");
      assert.equal(conflictErr.statusCode, 409);
      assert.equal(conflictErr.code, "CONFLICT");
      assert.equal(conflictErr.isOperational, true);

      const notFoundErr = AppError.notFound("Tidak ditemukan");
      assert.equal(notFoundErr.statusCode, 404);
      assert.equal(notFoundErr.code, "NOT_FOUND");
    });

    it("memetakan error Prisma P2002 -> 409 CONFLICT, P2025 -> 404 NOT_FOUND, P2003 -> 400 VALIDATION_ERROR", () => {
      const p2002 = mapPrismaError({
        name: "PrismaClientKnownRequestError",
        code: "P2002",
        meta: { target: ["nim"] },
      });
      assert.ok(p2002 instanceof AppError);
      assert.equal(p2002.statusCode, 409);
      assert.equal(p2002.code, "CONFLICT");

      const p2025 = mapPrismaError({
        name: "PrismaClientKnownRequestError",
        code: "P2025",
      });
      assert.ok(p2025 instanceof AppError);
      assert.equal(p2025.statusCode, 404);
      assert.equal(p2025.code, "NOT_FOUND");

      const p2003 = mapPrismaError({
        name: "PrismaClientKnownRequestError",
        code: "P2003",
      });
      assert.ok(p2003 instanceof AppError);
      assert.equal(p2003.statusCode, 400);
      assert.equal(p2003.code, "VALIDATION_ERROR");
    });
  });
});

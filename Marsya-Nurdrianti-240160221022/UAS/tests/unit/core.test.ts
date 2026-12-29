import test from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword } from "../../src/services/auth.service.ts";
import { signAccessToken, verifyAccessToken } from "../../src/services/token.service.ts";
import { validateLogin, validateRegister } from "../../src/validations/auth.validation.ts";
import { validateCreateAbsensi, validateCreateSesi } from "../../src/validations/absensi.validation.ts";
import { redactSensitive, writeLog } from "../../src/logger/logger.ts";
import { mapPrismaError } from "../../src/middlewares/error-handler.ts";
import { loadConfig } from "../../src/config/env.ts";

// Ensure valid JWT_SECRET for unit tests
process.env["JWT_SECRET"] = "test-jwt-secret-minimal-32-bytes-panjang-sekali-2026";
process.env["LOG_LEVEL"] = "info";

test("scrypt hash dan verifyPassword berfungsi dengan timingSafeEqual", async () => {
  const hash = await hashPassword("PasswordKuat123!");
  assert.ok(hash.startsWith("scrypt$"));
  assert.equal(await verifyPassword("PasswordKuat123!", hash), true);
  assert.equal(await verifyPassword("PasswordSalah", hash), false);
  assert.equal(await verifyPassword("PasswordKuat123!", "invalid-hash"), false);
});

test("JWT HS256 sign dan verify memvalidasi sub, role, dan expiration", () => {
  const token = signAccessToken(42, "MAHASISWA");
  const claims = verifyAccessToken(token);
  assert.ok(claims);
  assert.equal(claims.sub, 42);
  assert.equal(claims.role, "MAHASISWA");
  assert.equal(typeof claims.exp, "number");

  assert.equal(verifyAccessToken("token.tidak.valid"), null);
  assert.equal(verifyAccessToken(`${token}tampered`), null);

  // Token benar-benar kedaluwarsa harus ditolak
  const expiredToken = signAccessToken(42, "MAHASISWA", "-1s");
  assert.equal(verifyAccessToken(expiredToken), null);
});

test("validateRegister menolak field role, unknown field, dan regex salah", () => {
  assert.throws(
    () =>
      validateRegister({
        nama: "Marsya",
        email: "marsya@student.unsap.ac.id",
        nim: "240160221022",
        password: "Password123",
        role: "ADMIN",
      }),
    /role/i,
  );

  assert.throws(
    () =>
      validateRegister({
        nama: "Marsya",
        email: "bukan-email",
        nim: "240160221022",
        password: "Password123",
      }),
    /tidak valid/i,
  );

  assert.throws(
    () =>
      validateRegister({
        nama: "Marsya",
        email: "marsya@student.unsap.ac.id",
        nim: "123",
        password: "Password123",
      }),
    /tidak valid/i,
  );

  const ok = validateRegister({
    nama: "  Marsya Nurdrianti ",
    email: "MARSYA@student.unsap.ac.id",
    nim: "240160221022",
    password: "Password123",
  });
  assert.equal(ok.nama, "Marsya Nurdrianti");
  assert.equal(ok.email, "marsya@student.unsap.ac.id");
});

test("validateLogin menolak unknown fields dan format salah", () => {
  assert.throws(
    () => validateLogin({ email: "a@b.com", password: "123", extra: true }),
    /tidak dikenal/i,
  );
  assert.equal(validateLogin({ email: "A@B.com", password: "x" }).email, "a@b.com");
});

test("validateCreateAbsensi menolak penyamaran userId/nim", () => {
  assert.throws(
    () => validateCreateAbsensi({ sesiAbsensiId: 1, userId: 99, status: "HADIR" }),
    /userId|nim/i,
  );
  assert.throws(
    () => validateCreateAbsensi({ sesiAbsensiId: 1, nim: "240160221099", status: "HADIR" }),
    /userId|nim/i,
  );
  const ok = validateCreateAbsensi({ sesiAbsensiId: 1, status: "HADIR" });
  assert.equal(ok.sesiAbsensiId, 1);
  assert.equal(ok.status, "HADIR");
});

test("validateCreateSesi menolak waktuSelesai <= waktuMulai", () => {
  assert.throws(
    () =>
      validateCreateSesi({
        judul: "Pertemuan 16",
        tanggal: "2026-12-29T00:00:00.000Z",
        waktuMulai: "2026-12-29T10:00:00.000Z",
        waktuSelesai: "2026-12-29T09:00:00.000Z",
      }),
    /waktuSelesai/i,
  );
});

test("logger redact dan hierarki LOG_LEVEL bekerja", () => {
  const redacted = redactSensitive({
    email: "u@example.com",
    password: "secret",
    passwordHash: "scrypt$abc",
    jwtSecret: "super-secret",
    headers: { authorization: "Bearer token", cookie: "sid=1" },
  }) as Record<string, any>;

  assert.equal(redacted.email, "u@example.com");
  assert.equal(redacted.password, "[REDACTED]");
  assert.equal(redacted.passwordHash, "[REDACTED]");
  assert.equal(redacted.jwtSecret, "[REDACTED]");
  assert.equal(redacted.headers.authorization, "[REDACTED]");
  assert.equal(redacted.headers.cookie, "[REDACTED]");

  const prev = process.env["LOG_LEVEL"];
  try {
    process.env["LOG_LEVEL"] = "warn";
    assert.equal(writeLog("debug", "d", undefined, () => {}), null);
    assert.equal(writeLog("info", "i", undefined, () => {}), null);
    assert.ok(writeLog("warn", "w", undefined, () => {}));
    assert.ok(writeLog("error", "e", undefined, () => {}));
  } finally {
    if (prev === undefined) delete process.env["LOG_LEVEL"];
    else process.env["LOG_LEVEL"] = prev;
  }
});

test("mapPrismaError memetakan P2002, P2025, P2003, dan P1001", () => {
  assert.equal(mapPrismaError({ code: "P2002" })?.statusCode, 409);
  assert.equal(mapPrismaError({ code: "P2025" })?.statusCode, 404);
  assert.equal(mapPrismaError({ code: "P2003" })?.statusCode, 400);
  assert.equal(mapPrismaError({ code: "P1001" })?.statusCode, 500);
});

test("loadConfig menolak JWT_SECRET pendek dan PORT tidak valid", () => {
  assert.throws(
    () => loadConfig({ PORT: "abc", JWT_SECRET: "pendek" }),
    /PORT[\s\S]*JWT_SECRET/,
  );
});

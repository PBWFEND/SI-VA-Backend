import test from "node:test";
import assert from "node:assert/strict";
import {
  validateRegister,
  validateLogin,
  validateCreateMahasiswa,
  validateUpdateMahasiswa,
  validateMahasiswaFilter,
} from "../../src/validation/schemas.ts";
import { loadConfig } from "../../src/config/env.ts";
import { redactSensitive } from "../../src/logger/logger.ts";

test("validateRegister menerima input valid dan menormalisasi email", () => {
  const res = validateRegister({
    nama: "  Faishal Rizky Fadhilah  ",
    email: "  FAISHAL@EXAMPLE.COM ",
    nim: "240160221013",
    password: "password123",
  });
  assert.equal(res.details.length, 0);
  assert.deepEqual(res.data, {
    nama: "Faishal Rizky Fadhilah",
    email: "faishal@example.com",
    nim: "240160221013",
    password: "password123",
    role: "user",
  });
});

test("validateRegister menolak NIM bukan 12 digit, password pendek, dan role tidak valid", () => {
  const res = validateRegister({
    nama: "",
    email: "bukan-email",
    nim: "12345",
    password: "short",
    role: "superadmin",
  });
  assert.ok(res.details.length >= 4);
  assert.equal(res.data, undefined);
});

test("validateLogin menerima email valid dan password tidak kosong", () => {
  const res = validateLogin({ email: "user@example.com", password: "a" });
  assert.equal(res.details.length, 0);
  assert.equal(res.data?.email, "user@example.com");
});

test("validateCreateMahasiswa & validateUpdateMahasiswa memvalidasi field dan melarang ubah nim", () => {
  const valid = validateCreateMahasiswa({
    nim: "240160221099",
    nama: "Mahasiswa Baru",
    prodi: "Informatika",
    angkatan: 2024,
  });
  assert.equal(valid.details.length, 0);

  const patchNim = validateUpdateMahasiswa({ nim: "240160221088", nama: "Ubah" });
  assert.ok(patchNim.details.length > 0);

  const patchEmpty = validateUpdateMahasiswa({});
  assert.ok(patchEmpty.details.length > 0);

  const patchValid = validateUpdateMahasiswa({ prodi: "Sistem Informasi" });
  assert.equal(patchValid.details.length, 0);
  assert.deepEqual(patchValid.data, { prodi: "Sistem Informasi" });
});

test("validateMahasiswaFilter memvalidasi parameter query prodi dan angkatan", () => {
  const valid = validateMahasiswaFilter({ prodi: "Informatika", angkatan: "2024" });
  assert.equal(valid.details.length, 0);
  assert.deepEqual(valid.data, { prodi: "Informatika", angkatan: 2024 });

  const invalid = validateMahasiswaFilter({ prodi: "   ", angkatan: "24" });
  assert.equal(invalid.details.length, 2);
});

test("loadConfig mengumpulkan semua kesalahan environment sekaligus", () => {
  assert.throws(
    () =>
      loadConfig({
        NODE_ENV: "invalid",
        PORT: "99999",
        JWT_SECRET: "pendek",
        JWT_EXPIRES_IN: "-10",
        LOG_LEVEL: "verbose",
        SHUTDOWN_TIMEOUT_MS: "10",
      }),
    /Konfigurasi environment tidak valid/
  );
});

test("redactSensitive menyamarkan field sensitif secara rekursif", () => {
  const masked = redactSensitive({
    user: "faishal",
    password: "secret-password",
    nested: {
      accessToken: "abc.def.ghi",
      authorization: "Bearer xyz",
      passwordHash: "scrypt$123",
      ok: true,
    },
  });
  assert.deepEqual(masked, {
    user: "faishal",
    password: "[REDACTED]",
    nested: {
      accessToken: "[REDACTED]",
      authorization: "[REDACTED]",
      passwordHash: "[REDACTED]",
      ok: true,
    },
  });
});

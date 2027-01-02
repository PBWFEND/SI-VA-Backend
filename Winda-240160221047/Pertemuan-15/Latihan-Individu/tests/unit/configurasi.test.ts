import test from "node:test";
import assert from "node:assert/strict";
import {
  bacaKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
} from "../../src/config/env.ts";

test("Konfigurasi menggunakan nilai default development", () => {
  const config = bacaKonfigurasi({});

  assert.equal(config.NODE_ENV, "development");
  assert.equal(config.PORT, 3015);
  assert.equal(config.LOG_LEVEL, "info");
  assert.equal(config.APP_VERSION, "1.0.0");
  assert.equal(config.APP_NAME, "API Perpustakaan");
  assert.equal(config.DATABASE_URL, "file:./data/dev.db");
});

test("Konfigurasi membaca nilai dari environment", () => {
  const config = bacaKonfigurasi({
    NODE_ENV: "test",
    PORT: "4000",
    LOG_LEVEL: "debug",
    APP_NAME: "API Pengujian",
    APP_VERSION: "2.0.0",
    DATABASE_URL: "file:./test.db",
  });

  assert.equal(config.NODE_ENV, "test");
  assert.equal(config.PORT, 4000);
  assert.equal(config.LOG_LEVEL, "debug");
  assert.equal(config.APP_NAME, "API Pengujian");
  assert.equal(config.APP_VERSION, "2.0.0");
});

test("Konfigurasi menolak NODE_ENV yang tidak valid", () => {
  assert.throws(
    () => bacaKonfigurasi({ NODE_ENV: "staging" }),
    KonfigurasiError,
  );
});

test("Konfigurasi menolak PORT di luar batas", () => {
  assert.throws(
    () => bacaKonfigurasi({ PORT: "70000" }),
    KonfigurasiError,
  );
});

test("Konfigurasi menolak PORT yang bukan angka", () => {
  assert.throws(
    () => bacaKonfigurasi({ PORT: "abc" }),
    KonfigurasiError,
  );
});

test("Konfigurasi menolak LOG_LEVEL yang tidak valid", () => {
  assert.throws(
    () => bacaKonfigurasi({ LOG_LEVEL: "trace" }),
    KonfigurasiError,
  );
});

test("DATABASE_URL wajib diisi pada production", () => {
  assert.throws(
    () => bacaKonfigurasi({
      NODE_ENV: "production",
      DATABASE_URL: "",
    }),
    KonfigurasiError,
  );
});

test("Konfigurasi production menerima DATABASE_URL", () => {
  const config = bacaKonfigurasi({
    NODE_ENV: "production",
    DATABASE_URL: "file:./production.db",
  });

  assert.equal(config.NODE_ENV, "production");
});

test("Samarkan URL database menyembunyikan username dan password", () => {
  const hasil = samarkanDatabaseUrl(
    "postgresql://admin:rahasia@localhost:5432/perpustakaan",
  );

  assert.ok(!hasil.includes("rahasia"));
  assert.ok(!hasil.includes("admin"));
  assert.ok(hasil.includes("***"));
});

test("Samarkan URL database mempertahankan URL file", () => {
  assert.equal(
    samarkanDatabaseUrl("file:./data/dev.db"),
    "file:./data/dev.db",
  );
});
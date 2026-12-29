/**
 * Pertemuan 15 — Test unit konfigurasi deployment.
 * Tujuan: memastikan variabel lingkungan yang salah ditolak sebelum server
 *         membuka port, dan nilai sensitif tidak tercetak apa adanya.
 * Cara menjalankan: npm test.
 * Contoh pengujian: NODE_ENV=production tanpa DATABASE_URL melempar KonfigurasiError.
 */

import assert from "node:assert/strict";
import test from "node:test";
import {
  bacaKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
} from "../../src/config/env.ts";

test("konfigurasi memakai nilai bawaan saat environment kosong", () => {
  const konfigurasi = bacaKonfigurasi({});
  assert.equal(konfigurasi.lingkungan, "development");
  assert.equal(konfigurasi.port, 3015);
  assert.equal(konfigurasi.logLevel, "info");
  assert.equal(konfigurasi.versi, "1.0.0");
});

test("NODE_ENV tidak dikenal dilaporkan sebagai masalah", () => {
  assert.throws(
    () => bacaKonfigurasi({ NODE_ENV: "prod" }),
    (galat: unknown) => galat instanceof KonfigurasiError
      && galat.masalah.some((pesan) => pesan.includes("NODE_ENV")),
  );
});

test("PORT di luar rentang ditolak", () => {
  assert.throws(
    () => bacaKonfigurasi({ PORT: "70000" }),
    (galat: unknown) => galat instanceof KonfigurasiError
      && galat.masalah.some((pesan) => pesan.includes("PORT")),
  );
});

test("PORT bukan bilangan ditolak", () => {
  assert.throws(
    () => bacaKonfigurasi({ PORT: "abc" }),
    (galat: unknown) => galat instanceof KonfigurasiError
      && galat.masalah.some((pesan) => pesan.includes("PORT")),
  );
});

test("LOG_LEVEL tidak dikenal ditolak", () => {
  assert.throws(
    () => bacaKonfigurasi({ LOG_LEVEL: "verbose" }),
    (galat: unknown) => galat instanceof KonfigurasiError
      && galat.masalah.some((pesan) => pesan.includes("LOG_LEVEL")),
  );
});

test("production mewajibkan DATABASE_URL", () => {
  assert.throws(
    () => bacaKonfigurasi({ NODE_ENV: "production" }),
    (galat: unknown) => galat instanceof KonfigurasiError
      && galat.masalah.some((pesan) => pesan.includes("DATABASE_URL")),
  );
});

test("production menerima konfigurasi lengkap", () => {
  const konfigurasi = bacaKonfigurasi({
    NODE_ENV: "production",
    PORT: "8080",
    DATABASE_URL: "postgres://admin:rahasia@db.local:5432/perpustakaan",
  });
  assert.equal(konfigurasi.lingkungan, "production");
  assert.equal(konfigurasi.port, 8080);
  assert.equal(konfigurasi.databaseUrl, "postgres://admin:rahasia@db.local:5432/perpustakaan");
});

test("seluruh masalah dilaporkan dalam satu error", () => {
  assert.throws(
    () => bacaKonfigurasi({ NODE_ENV: "production", PORT: "0", LOG_LEVEL: "verbose" }),
    (galat: unknown) => galat instanceof KonfigurasiError && galat.masalah.length === 3,
  );
});

test("URL database disamarkan sebelum dicetak", () => {
  assert.equal(
    samarkanDatabaseUrl("postgres://admin:rahasia@db.local:5432/perpustakaan"),
    "postgres://***@db.local:5432/perpustakaan",
  );
  assert.equal(samarkanDatabaseUrl(""), "(belum diisi)");
});

test("Latihan 5: CORS_ORIGIN valid diterima dan nilai tidak valid ditolak", () => {
  const bawaan = bacaKonfigurasi({});
  assert.equal(bawaan.corsOrigin, "*");

  const khusus = bacaKonfigurasi({ CORS_ORIGIN: "http://localhost:3000, https://app.kampus.ac.id" });
  assert.equal(khusus.corsOrigin, "http://localhost:3000,https://app.kampus.ac.id");

  assert.throws(
    () => bacaKonfigurasi({ CORS_ORIGIN: "bukan-url" }),
    (galat: unknown) => galat instanceof KonfigurasiError
      && galat.masalah.some((pesan) => pesan.includes("CORS_ORIGIN")),
  );
});

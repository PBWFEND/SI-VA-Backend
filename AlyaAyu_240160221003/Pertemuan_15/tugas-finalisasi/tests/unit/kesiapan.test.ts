import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bacaKonfigurasi } from "../../src/config/env.ts";
import { hitungUptime, susunKesiapan } from "../../src/health/kesiapan.ts";

describe("Unit — Liveness dan Readiness Aplikasi (Pertemuan 15)", () => {
  const konfig = bacaKonfigurasi({
    NODE_ENV: "production",
    DATABASE_URL: "file:/app/data/production.db",
    JWT_SECRET: "rahasia-uji-kesiapan-alya-240160221003-panjang",
    APP_VERSION: "1.2.3",
  });

  it("hitungUptime menghitung detik penuh dan membatasi nilai minimum 0", () => {
    assert.equal(hitungUptime(1_000, 14_999), 13);
    assert.equal(hitungUptime(5_000, 2_000), 0);
  });

  it("susunKesiapan mengembalikan status siap ketika konfigurasi dan database tersedia", () => {
    const hasil = susunKesiapan(konfig, 1_000, true, 6_500);
    assert.equal(hasil.status, "siap");
    assert.equal(hasil.uptimeDetik, 5);
    assert.equal(hasil.versi, "1.2.3");
    assert.equal(hasil.lingkungan, "production");
    assert.deepEqual(hasil.pemeriksaan, { konfigurasi: true, database: true });
  });

  it("susunKesiapan mengembalikan status belum ketika pemeriksaan database gagal", () => {
    const hasil = susunKesiapan(konfig, 1_000, false, 6_500);
    assert.equal(hasil.status, "belum");
    assert.deepEqual(hasil.pemeriksaan, { konfigurasi: true, database: false });
  });
});

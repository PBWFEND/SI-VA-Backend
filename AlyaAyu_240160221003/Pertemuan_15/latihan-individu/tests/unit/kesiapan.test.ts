/**
 * Pertemuan 15 — Test unit ringkasan kesiapan.
 * Tujuan: membuktikan uptime dihitung benar dan status kesiapan mengikuti hasil
 *         pemeriksaan, bukan nilai tetap.
 * Cara menjalankan: npm test.
 * Contoh pengujian: susunKesiapan pada konfigurasi valid menghasilkan status siap.
 */

import assert from "node:assert/strict";
import test from "node:test";
import type { Konfigurasi } from "../../src/config/env.ts";
import { hitungUptime, susunKesiapan } from "../../src/health/kesiapan.ts";

/** Konfigurasi minimal untuk menguji fungsi kesiapan tanpa membaca process.env. */
const konfigurasiUji: Konfigurasi = {
  lingkungan: "test",
  port: 3015,
  versi: "1.0.0",
  namaAplikasi: "API Perpustakaan",
  logLevel: "info",
  databaseUrl: "file:./data/dev.db",
  corsOrigin: ["http://localhost:5173"],
};

test("uptime dibulatkan ke bawah dalam detik", () => {
  assert.equal(hitungUptime(1_000, 4_999), 3);
});

test("uptime tidak negatif ketika jam bergeser", () => {
  assert.equal(hitungUptime(5_000, 4_000), 0);
});

test("konfigurasi valid menghasilkan status siap", () => {
  const kesiapan = susunKesiapan(konfigurasiUji, Date.now() - 2_000);
  assert.equal(kesiapan.status, "siap");
  assert.equal(kesiapan.uptimeDetik >= 2, true);
  assert.equal(kesiapan.pemeriksaan.konfigurasi, true);
  assert.equal(kesiapan.pemeriksaan.penyimpanan, true);
});

test("port tidak valid membuat status belum", () => {
  const kesiapan = susunKesiapan({ ...konfigurasiUji, port: 0 }, Date.now());
  assert.equal(kesiapan.status, "belum");
  assert.equal(kesiapan.pemeriksaan.konfigurasi, false);
});

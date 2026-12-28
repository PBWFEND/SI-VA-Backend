import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bacaKonfigurasi } from "../../src/config/env.ts";
import { hitungUptime, susunKesiapan } from "../../src/health/kesiapan.ts";

describe("kesiapan (Tugas Utama P15)", () => {
  it("menghitung uptime dibulatkan ke detik penuh dan tidak negatif", () => {
    assert.equal(hitungUptime(1000, 4900), 3);
    assert.equal(hitungUptime(5000, 1000), 0);
  });

  it("mengembalikan status siap saat database merespons true", async () => {
    const cfg = bacaKonfigurasi({ APP_VERSION: "1.2.3" });
    const hasil = await susunKesiapan(cfg, 1000, async () => true, 6500);
    assert.equal(hasil.status, "siap");
    assert.equal(hasil.versi, "1.2.3");
    assert.equal(hasil.uptimeDetik, 5);
    assert.deepEqual(hasil.pemeriksaan, { konfigurasi: true, database: true });
  });

  it("mengembalikan status belum saat pemeriksaan database gagal/throw", async () => {
    const cfg = bacaKonfigurasi({});
    const hasil = await susunKesiapan(
      cfg,
      0,
      async () => {
        throw new Error("koneksi terputus");
      },
      2000,
    );
    assert.equal(hasil.status, "belum");
    assert.deepEqual(hasil.pemeriksaan, { konfigurasi: true, database: false });
  });
});

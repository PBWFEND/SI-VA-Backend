import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bacaKonfigurasi, KonfigurasiError, samarkanDatabaseUrl } from "../../src/config/env.ts";

const SECRET_SAH = "rahasia-uji-konfigurasi-alya-240160221003-panjang";

describe("Unit — Validasi Konfigurasi Environment (Pertemuan 15)", () => {
  it("membaca konfigurasi development dengan nilai bawaan yang aman", () => {
    const konfig = bacaKonfigurasi({
      JWT_SECRET: SECRET_SAH,
    });

    assert.equal(konfig.nodeEnv, "development");
    assert.equal(konfig.port, 3015);
    assert.equal(konfig.appName, "Sistem Informasi Perpustakaan");
    assert.equal(konfig.appVersion, "1.0.0");
    assert.equal(konfig.databaseUrl, "file:./prisma/uas.db");
    assert.equal(konfig.logLevel, "info");
    assert.deepEqual(konfig.corsOrigin, ["http://localhost:5173", "http://localhost:3000"]);
    assert.equal(Object.isFrozen(konfig), true);
  });

  it("mewajibkan DATABASE_URL secara eksplisit saat NODE_ENV=production", () => {
    assert.throws(
      () =>
        bacaKonfigurasi({
          NODE_ENV: "production",
          JWT_SECRET: SECRET_SAH,
        }),
      (err: unknown) => {
        assert.ok(err instanceof KonfigurasiError);
        assert.ok(err.masalah.some((pesan) => pesan.includes("DATABASE_URL wajib diisi")));
        return true;
      },
    );

    const produksi = bacaKonfigurasi({
      NODE_ENV: "production",
      DATABASE_URL: "file:/app/data/production.db",
      JWT_SECRET: SECRET_SAH,
      PORT: "8080",
      LOG_LEVEL: "warn",
    });
    assert.equal(produksi.nodeEnv, "production");
    assert.equal(produksi.port, 8080);
    assert.equal(produksi.logLevel, "warn");
  });

  it("mengumpulkan seluruh kesalahan konfigurasi sekaligus dalam satu KonfigurasiError", () => {
    let tertangkap: unknown;
    try {
      bacaKonfigurasi({
        NODE_ENV: "staging",
        PORT: "70000",
        LOG_LEVEL: "verbose",
        JWT_SECRET: "terlalu-pendek",
        CORS_ORIGIN: "   ",
        RATE_LIMIT_MAX: "0",
      });
    } catch (error) {
      tertangkap = error;
    }

    assert.ok(tertangkap instanceof KonfigurasiError);
    assert.equal(tertangkap.masalah.length, 6);
    assert.ok(tertangkap.masalah.some((m) => m.includes("NODE_ENV")));
    assert.ok(tertangkap.masalah.some((m) => m.includes("PORT")));
    assert.ok(tertangkap.masalah.some((m) => m.includes("LOG_LEVEL")));
    assert.ok(tertangkap.masalah.some((m) => m.includes("JWT_SECRET")));
    assert.ok(tertangkap.masalah.some((m) => m.includes("CORS_ORIGIN")));
    assert.ok(tertangkap.masalah.some((m) => m.includes("RATE_LIMIT_MAX")));
  });

  it("samarkanDatabaseUrl menyamarkan kredensial URL tanpa mengubah path SQLite lokal", () => {
    assert.equal(
      samarkanDatabaseUrl("postgresql://admin:RahasiaDb123@db.internal:5432/perpustakaan"),
      "postgresql://admin:***@db.internal:5432/perpustakaan",
    );
    assert.equal(samarkanDatabaseUrl("file:./prisma/dev.db"), "file:./prisma/dev.db");
  });
});

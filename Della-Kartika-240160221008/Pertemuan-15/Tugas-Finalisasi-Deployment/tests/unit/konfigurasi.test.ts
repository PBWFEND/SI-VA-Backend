import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  bacaKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
} from "../../src/config/env.ts";

describe("Unit Test — Validasi Konfigurasi Environment & Penyamaran URL", () => {
  it("memakai default aman pada lingkungan development tanpa DATABASE_URL", () => {
    const cfg = bacaKonfigurasi({});

    assert.equal(cfg.NODE_ENV, "development");
    assert.equal(cfg.PORT, 3015);
    assert.equal(cfg.LOG_LEVEL, "info");
    assert.equal(cfg.DATABASE_URL, "file:./prisma/dev.db");
    assert.equal(cfg.SHUTDOWN_TIMEOUT_MS, 10000);
    assert.equal(cfg.APP_VERSION, "1.0.0");
    assert.equal(Object.isFrozen(cfg), true);
  });

  it("mewajibkan DATABASE_URL saat NODE_ENV=production dan menolak jika kosong", () => {
    assert.throws(
      () => bacaKonfigurasi({ NODE_ENV: "production" }),
      (err: unknown) => {
        assert.ok(err instanceof KonfigurasiError);
        assert.match(err.masalah.join(" "), /DATABASE_URL wajib diisi/);
        return true;
      }
    );
  });

  it("menerima konfigurasi production yang lengkap beserta CORS_ORIGIN dan SHUTDOWN_TIMEOUT_MS", () => {
    const cfg = bacaKonfigurasi({
      NODE_ENV: "production",
      PORT: "8080",
      LOG_LEVEL: "warn",
      DATABASE_URL: "postgres://absensi:rahasia@db.kampus.ac.id:5432/absensi",
      CORS_ORIGIN: "https://si-va.kampus.ac.id",
      SHUTDOWN_TIMEOUT_MS: "5000",
      APP_VERSION: "1.2.3",
    });

    assert.equal(cfg.NODE_ENV, "production");
    assert.equal(cfg.PORT, 8080);
    assert.equal(cfg.LOG_LEVEL, "warn");
    assert.equal(cfg.CORS_ORIGIN, "https://si-va.kampus.ac.id");
    assert.equal(cfg.SHUTDOWN_TIMEOUT_MS, 5000);
    assert.equal(cfg.APP_VERSION, "1.2.3");
  });

  it("mengumpulkan seluruh kesalahan konfigurasi sekaligus dalam satu KonfigurasiError", () => {
    assert.throws(
      () =>
        bacaKonfigurasi({
          NODE_ENV: "staging",
          PORT: "70000",
          LOG_LEVEL: "verbose",
          DATABASE_URL: "invalid-dsn",
          CORS_ORIGIN: "bukan-url",
          SHUTDOWN_TIMEOUT_MS: "50",
        }),
      (err: unknown) => {
        assert.ok(err instanceof KonfigurasiError);
        assert.equal(err.masalah.length, 6);
        assert.match(err.masalah[0] ?? "", /NODE_ENV/);
        assert.match(err.masalah[1] ?? "", /PORT/);
        assert.match(err.masalah[2] ?? "", /DATABASE_URL/);
        assert.match(err.masalah[3] ?? "", /LOG_LEVEL/);
        assert.match(err.masalah[4] ?? "", /CORS_ORIGIN/);
        assert.match(err.masalah[5] ?? "", /SHUTDOWN_TIMEOUT_MS/);
        return true;
      }
    );
  });

  it("menyamarkan username dan password pada URL database tanpa mengubah URL SQLite file:", () => {
    assert.equal(
      samarkanDatabaseUrl("postgres://della:secret123@db.internal:5432/absensi"),
      "postgres://***@db.internal:5432/absensi"
    );
    assert.equal(
      samarkanDatabaseUrl("file:./prisma/dev.db"),
      "file:./prisma/dev.db"
    );
    assert.equal(samarkanDatabaseUrl(""), "(belum diisi)");
  });
});

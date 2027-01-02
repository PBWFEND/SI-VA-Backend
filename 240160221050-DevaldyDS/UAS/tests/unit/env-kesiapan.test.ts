import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  bacaKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
} from "../../src/config/validasi.js";
import { susunKesiapan } from "../../src/health/kesiapan.js";

describe("Validasi environment (bacaKonfigurasi)", () => {
  it("melaporkan seluruh kesalahan konfigurasi sekaligus", () => {
    assert.throws(
      () =>
        bacaKonfigurasi({
          NODE_ENV: "prod",
          PORT: "70000",
          DATABASE_URL: "",
          JWT_SECRET: "pendek",
          JWT_EXPIRES_IN: "abc",
          LOG_LEVEL: "verbose",
          CORS_ORIGINS: "ftp://contoh.invalid",
          POST_BUKU_RATE_LIMIT: "0",
        }),
      (err: unknown) => {
        assert.ok(err instanceof KonfigurasiError);
        assert.ok(err.masalah.length >= 7);
        return true;
      },
    );
  });

  it("membekukan konfigurasi valid dan menolak placeholder JWT_SECRET di production", () => {
    const valid = bacaKonfigurasi({
      NODE_ENV: "production",
      PORT: "8080",
      DATABASE_URL: "postgres://user:rahasia@db.example.com:5432/app",
      JWT_SECRET: "kunci_produksi_unik_dan_panjang_minimal_32_karakter",
    });
    assert.equal(Object.isFrozen(valid), true);
    assert.equal(valid.port, 8080);

    assert.throws(
      () =>
        bacaKonfigurasi({
          NODE_ENV: "production",
          DATABASE_URL: "postgres://user:rahasia@db.example.com:5432/app",
          JWT_SECRET: "ganti_dengan_secret_acak_minimal_32_karakter",
        }),
      KonfigurasiError,
    );
  });
});

describe("Penyamaran DATABASE_URL dan redaksi log", () => {
  it("menyamarkan kredensial tanpa merusak path SQLite", () => {
    assert.equal(samarkanDatabaseUrl("file:./dev.db"), "file:./dev.db");
    assert.equal(
      samarkanDatabaseUrl("postgres://user:rahasia@db.example.com:5432/app"),
      "postgres://***@db.example.com:5432/app",
    );
  });

  it("meredaksi field sensitif di logger", async () => {
    process.env.NODE_ENV = "test";
    process.env.DATABASE_URL = "file:./test-logger.db";
    process.env.JWT_SECRET = "test-secret-logger-panjang-minimal-32-karakter-999";
    const { redaksi } = await import("../../src/logger/logger.js");

    const hasil = redaksi({
      password: "PasswordRahasia!",
      jwtSecret: "rahasia",
      databaseUrl: "postgres://admin:rahasia@db.internal:5432/buku",
      aman: "ok",
    }) as Record<string, unknown>;

    assert.equal(hasil.password, "[REDACTED]");
    assert.equal(hasil.jwtSecret, "[REDACTED]");
    assert.equal(hasil.databaseUrl, "postgres://***@db.internal:5432/buku");
    assert.equal(hasil.aman, "ok");
  });
});

describe("Penyusun readiness (susunKesiapan)", () => {
  it("mengembalikan siap saat database terhubung dan belum_siap saat gagal", async () => {
    const ok = await susunKesiapan({
      lingkungan: "test",
      versi: "1.0.0",
      mulaiPadaMs: 1_000_000,
      sekarangMs: 1_045_900,
      cekDatabase: async () => {},
    });
    assert.deepEqual(ok, {
      status: "siap",
      lingkungan: "test",
      versi: "1.0.0",
      uptimeDetik: 45,
      database: "terhubung",
    });

    const gagal = await susunKesiapan({
      lingkungan: "production",
      versi: "1.0.0",
      mulaiPadaMs: 1_000_000,
      sekarangMs: 1_010_000,
      cekDatabase: async () => {
        throw new Error("terputus");
      },
    });
    assert.deepEqual(gagal, {
      status: "belum_siap",
      lingkungan: "production",
      versi: "1.0.0",
      uptimeDetik: 10,
      database: "terputus",
    });
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  bacaKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
} from "../../src/config/env.ts";

describe("Unit Test — Konfigurasi Environment & Penyamaran URL", () => {
  it("mengumpulkan seluruh kesalahan konfigurasi sekaligus dalam KonfigurasiError", () => {
    assert.throws(
      () =>
        bacaKonfigurasi({
          NODE_ENV: "prod",
          PORT: "70000",
          LOG_LEVEL: "verbose",
          JWT_SECRET: "pendek",
        }),
      (err: unknown) => {
        assert.ok(err instanceof KonfigurasiError);
        assert.equal(err.masalah.length, 4);
        return true;
      }
    );
  });

  it("mewajibkan DATABASE_URL saat NODE_ENV=production dan membekukan konfigurasi", () => {
    assert.throws(
      () =>
        bacaKonfigurasi({
          NODE_ENV: "production",
          JWT_SECRET: "a".repeat(32),
        }),
      /DATABASE_URL wajib diisi/
    );

    const cfg = bacaKonfigurasi({
      NODE_ENV: "production",
      PORT: "8080",
      DATABASE_URL: "file:./prisma/dev.db",
      CORS_ORIGIN: "https://app.perpus.test",
      JWT_SECRET: "a".repeat(32),
    });
    assert.equal(Object.isFrozen(cfg), true);
    assert.equal(cfg.port, 8080);
    assert.deepEqual(cfg.corsOrigin, ["https://app.perpus.test"]);
  });

  it("menyamarkan kredensial pada DATABASE_URL sebelum dicetak", () => {
    assert.equal(
      samarkanDatabaseUrl("postgres://sarah:rahasia@db.example:5432/perpus"),
      "postgres://***@db.example:5432/perpus"
    );
    assert.equal(samarkanDatabaseUrl("file:./prisma/dev.db"), "file:./prisma/dev.db");
    assert.equal(samarkanDatabaseUrl(""), "(belum diisi)");
  });
});

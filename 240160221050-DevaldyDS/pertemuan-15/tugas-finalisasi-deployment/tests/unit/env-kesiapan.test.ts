import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  bacaKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
} from "../../src/config/env.js";
import { susunKesiapan } from "../../src/health/kesiapan.js";

describe("Konfigurasi & Kesiapan P15", () => {
  it("melaporkan seluruh masalah konfigurasi sekaligus", () => {
    assert.throws(
      () =>
        bacaKonfigurasi({
          NODE_ENV: "prod",
          PORT: "70000",
          LOG_LEVEL: "verbose",
        }),
      (err: unknown) => {
        assert.ok(err instanceof KonfigurasiError);
        assert.ok(err.masalah.length >= 3);
        return true;
      },
    );
  });

  it("mewajibkan DATABASE_URL saat NODE_ENV=production", () => {
    assert.throws(
      () => bacaKonfigurasi({ NODE_ENV: "production", PORT: "3015" }),
      KonfigurasiError,
    );

    const cfg = bacaKonfigurasi({
      NODE_ENV: "production",
      PORT: "8080",
      DATABASE_URL: "postgres://user:rahasia@db.example.com:5432/app",
    });
    assert.equal(cfg.port, 8080);
    assert.equal(
      samarkanDatabaseUrl(cfg.databaseUrl),
      "postgres://***@db.example.com:5432/app",
    );
  });

  it("membedakan readiness siap (200) dan belum siap (503) serta menghitung uptime", () => {
    const siap = susunKesiapan(
      { NODE_ENV: "development", PORT: "3015" },
      1_000_000,
      1_045_000,
    );
    assert.equal(siap.status, "siap");
    assert.equal(siap.uptimeDetik, 45);

    const belumSiap = susunKesiapan(
      { NODE_ENV: "production", PORT: "3015" },
      1_000_000,
      1_010_000,
    );
    assert.equal(belumSiap.status, "belum_siap");
    assert.ok(belumSiap.masalah.length > 0);
  });
});

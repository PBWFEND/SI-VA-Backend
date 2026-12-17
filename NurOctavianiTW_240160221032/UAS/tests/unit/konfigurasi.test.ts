import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  bacaKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
} from "../../src/config/env.ts";
import { redaksi } from "../../src/logger/logger.ts";

const secretValid = "0123456789abcdef0123456789abcdef";

describe("Unit Test — Konfigurasi & Redaksi Log", () => {
  it("membaca konfigurasi valid dan membekukannya dengan Object.freeze", () => {
    const cfg = bacaKonfigurasi({
      NODE_ENV: "development",
      PORT: "3016",
      JWT_SECRET: secretValid,
      CORS_ORIGIN: "http://localhost:5173",
    });
    assert.equal(cfg.port, 3016);
    assert.equal(Object.isFrozen(cfg), true);
  });

  it("melaporkan semua kesalahan konfigurasi sekaligus saat production tidak valid", () => {
    assert.throws(
      () =>
        bacaKonfigurasi({
          NODE_ENV: "production",
          PORT: "70000",
          JWT_SECRET: "pendek",
          DATABASE_URL: "",
          CORS_ORIGIN: "",
        }),
      (err: unknown) => {
        assert.ok(err instanceof KonfigurasiError);
        assert.ok(err.masalah.length >= 4);
        return true;
      }
    );
  });

  it("menyamarkan kredensial DATABASE_URL dan meredaksi field sensitif log", () => {
    assert.equal(
      samarkanDatabaseUrl("postgresql://user:pass123@host:5432/db"),
      "postgresql://***@host:5432/db"
    );
    const masked = redaksi({ password: "123", token: "abc", nim: "240160221032" }) as Record<
      string,
      unknown
    >;
    assert.equal(masked.password, "[REDACTED]");
    assert.equal(masked.token, "[REDACTED]");
    assert.equal(masked.nim, "240160221032");
  });
});

import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { describe, it } from "node:test";
import jwt from "jsonwebtoken";
import {
  KonfigurasiError,
  bacaKonfigurasi,
  resetCacheKonfigurasi,
  samarkanDatabaseUrl,
} from "../../src/config/env.ts";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema, semuaRefValid } from "../../src/docs/skema.ts";
import { susunKesiapan, susunLiveness } from "../../src/health/kesiapan.ts";
import { redaksi } from "../../src/logger/logger.ts";
import { hashPassword, verifyPassword } from "../../src/service/auth.service.ts";
import { terbitkanAccessToken, verifikasiAccessToken } from "../../src/service/token.service.ts";

describe("password hashing scrypt", () => {
  it("menghasilkan hash bersalt unik dan memverifikasi password benar/salah", async () => {
    const pw = "password-kuat-2026!";
    const h1 = await hashPassword(pw);
    const h2 = await hashPassword(pw);

    assert.ok(h1.startsWith("scrypt$"));
    assert.notEqual(h1, h2);
    assert.equal(await verifyPassword(pw, h1), true);
    assert.equal(await verifyPassword("password-salah", h1), false);
    assert.equal(await verifyPassword(pw, "format-rusak"), false);
  });
});

describe("konfigurasi environment & penyamaran URL", () => {
  it("melaporkan seluruh masalah sekaligus pada konfigurasi tidak valid", () => {
    assert.throws(
      () =>
        bacaKonfigurasi({
          NODE_ENV: "production",
          PORT: "99999",
          LOG_LEVEL: "verbose",
          JWT_SECRET: "pendek",
        }),
      (err: unknown) => {
        assert.ok(err instanceof KonfigurasiError);
        assert.ok(err.masalah.length >= 4);
        return true;
      },
    );
  });

  it("menyamarkan kredensial pada DATABASE_URL", () => {
    assert.equal(
      samarkanDatabaseUrl("postgresql://admin:rahasia@db.example.com:5432/absensi"),
      "postgresql://***@db.example.com:5432/absensi",
    );
    assert.equal(samarkanDatabaseUrl("file:./prisma/dev.db"), "file:./prisma/dev.db");
  });

  it("menyusun liveness dan readiness sesuai status DB", () => {
    const cfg = bacaKonfigurasi({
      NODE_ENV: "test",
      JWT_SECRET: randomBytes(32).toString("hex"),
    });
    const live = susunLiveness(cfg, 1000, 6000);
    assert.equal(live.status, "up");
    assert.equal(live.uptimeSeconds, 5);

    assert.equal(susunKesiapan(cfg, 1000, true, 6000).status, "siap");
    assert.equal(susunKesiapan(cfg, 1000, false, 6000).status, "belum_siap");
  });
});

describe("token JWT", () => {
  it("menerbitkan dan memverifikasi access token serta menolak token rusak/expired/alg none", () => {
    const secret = randomBytes(32).toString("hex");
    process.env.JWT_SECRET = secret;
    process.env.JWT_EXPIRES_IN = "15m";
    resetCacheKonfigurasi();

    const token = terbitkanAccessToken(42, "pengurus");
    const klaim = verifikasiAccessToken(token);
    assert.equal(klaim?.sub, 42);
    assert.equal(klaim?.role, "pengurus");

    // Token dimodifikasi
    const tampered = `${token.slice(0, -1)}${token.endsWith("a") ? "b" : "a"}`;
    assert.equal(verifikasiAccessToken(tampered), null);

    // Token kedaluwarsa
    const expired = jwt.sign({ sub: "42", role: "pengurus" }, secret, {
      algorithm: "HS256",
      expiresIn: -10,
    });
    assert.equal(verifikasiAccessToken(expired), null);

    // Token algoritma none
    const algNone = `${Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url")}.${Buffer.from(JSON.stringify({ sub: "42", role: "admin" })).toString("base64url")}.`;
    assert.equal(verifikasiAccessToken(algNone), null);
  });
});

describe("redaksi logger", () => {
  it("menyamarkan kunci sensitif secara rekursif", () => {
    const output = redaksi({
      email: "user@test.local",
      password: "secret-value",
      nested: {
        authorization: "Bearer abc",
        passwordHash: "scrypt$123$456",
        aman: "ok",
      },
    }) as Record<string, unknown>;

    assert.equal(output.email, "user@test.local");
    assert.equal(output.password, "[REDACTED]");
    const nested = output.nested as Record<string, unknown>;
    assert.equal(nested.authorization, "[REDACTED]");
    assert.equal(nested.passwordHash, "[REDACTED]");
    assert.equal(nested.aman, "ok");
  });
});

describe("kontrak OpenAPI 3.1", () => {
  it("memastikan seluruh $ref dapat diselesaikan dan seluruh example sesuai skemanya", () => {
    const refHilang = semuaRefValid(dokumenOpenAPI, dokumenOpenAPI.components.schemas);
    assert.deepEqual(refHilang, []);

    for (const [nama, skema] of Object.entries(dokumenOpenAPI.components.schemas)) {
      if (skema.example !== undefined) {
        const valid = cocokSkema(skema, skema.example, dokumenOpenAPI.components.schemas);
        assert.equal(valid, true, `Contoh pada skema '${nama}' tidak valid`);
      }
    }
  });
});

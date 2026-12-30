import test from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword } from "../../src/services/auth.service.ts";
import { signAccessToken, verifyAccessToken } from "../../src/services/token.service.ts";

process.env.JWT_SECRET = process.env.JWT_SECRET ?? "uas-test-secret-key-minimum-16-chars";

test("hashPassword menghasilkan salt acak berbeda setiap panggilan dan dapat diverifikasi", async () => {
  const h1 = await hashPassword("RahasiaUas2026!");
  const h2 = await hashPassword("RahasiaUas2026!");

  assert.notEqual(h1, h2);
  assert.match(h1, /^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
  assert.equal(await verifyPassword("RahasiaUas2026!", h1), true);
  assert.equal(await verifyPassword("PasswordSalah", h1), false);
});

test("verifyPassword menolak format hash yang rusak secara aman", async () => {
  assert.equal(await verifyPassword("apa-saja", "bukan-hash"), false);
  assert.equal(await verifyPassword("apa-saja", "sha256$abcd$ef01"), false);
  assert.equal(await verifyPassword("apa-saja", "scrypt$zz$yy"), false);
});

test("signAccessToken dan verifyAccessToken bekerja untuk token valid", () => {
  const token = signAccessToken({
    sub: "1",
    email: "faishal@example.com",
    nim: "240160221013",
    role: "admin",
  });
  const payload = verifyAccessToken(token);
  assert.equal(payload.sub, "1");
  assert.equal(payload.email, "faishal@example.com");
  assert.equal(payload.nim, "240160221013");
  assert.equal(payload.role, "admin");
  assert.ok(payload.exp > payload.iat);
});

test("verifyAccessToken menolak token kedaluwarsa, dimodifikasi, atau rusak", () => {
  const expired = signAccessToken(
    {
      sub: "2",
      email: "expired@example.com",
      nim: "240160221099",
      role: "user",
    },
    -5
  );
  assert.throws(() => verifyAccessToken(expired), /kedaluwarsa/);

  const valid = signAccessToken({
    sub: "3",
    email: "tamper@example.com",
    nim: "240160221098",
    role: "user",
  });
  const tampered = `${valid.slice(0, -1)}${valid.endsWith("A") ? "B" : "A"}`;
  assert.throws(() => verifyAccessToken(tampered), /Signature/);

  assert.throws(() => verifyAccessToken("tidak-valid"), /Format token/);
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../../src/errors/AppError.ts";
import { tokenService } from "../../src/service/token.service.ts";
import { hashPassword, verifyPassword } from "../../src/utils/password.ts";

describe("Unit Test — Password Hashing (scrypt) & JWT Token Service", () => {
  it("menghasilkan hash scrypt berformat versi dengan salt acak dan memverifikasi password dengan benar", async () => {
    const hash1 = await hashPassword("PasswordAman123!");
    const hash2 = await hashPassword("PasswordAman123!");

    assert.match(hash1, /^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
    assert.notEqual(hash1, hash2);

    assert.equal(await verifyPassword("PasswordAman123!", hash1), true);
    assert.equal(await verifyPassword("SalahPassword", hash1), false);
    assert.equal(await verifyPassword("PasswordAman123!", "format-rusak"), false);
  });

  it("menerbitkan dan memverifikasi JWT Bearer token tanpa memuat passwordHash", () => {
    const issued = tokenService.generateAccessToken({
      sub: 1,
      nim: "240160221008",
      nama: "Della Kartika",
      email: "della@si-va.local",
      role: "MAHASISWA",
    });

    assert.equal(issued.tokenType, "Bearer");
    assert.equal(issued.expiresIn, "15m");

    const decoded = tokenService.verifyAccessToken(issued.token);
    assert.equal(decoded.sub, 1);
    assert.equal(decoded.nim, "240160221008");
    assert.equal(decoded.role, "MAHASISWA");
  });

  it("menolak token kosong atau token tidak valid dengan AppError 401 UNAUTHORIZED", () => {
    assert.throws(
      () => tokenService.verifyAccessToken(""),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 401 &&
        err.code === "UNAUTHORIZED"
    );

    assert.throws(
      () => tokenService.verifyAccessToken("token.palsu.rusak"),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 401 &&
        err.code === "UNAUTHORIZED"
    );
  });
});

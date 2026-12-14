import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { NextFunction, Request, Response } from "express";

process.env.JWT_SECRET = process.env.JWT_SECRET ?? "rahasia-uji-perpustakaan-alya-240160221003-panjang";
process.env.LOG_LEVEL = "error";

const { hashPassword, verifikasiPassword } = await import("../../src/service/auth.service.ts");
const { buatToken, verifikasiToken } = await import("../../src/service/token.service.ts");
const {
  conflictError,
  forbiddenError,
  notFoundError,
  rateLimitedError,
  unauthorizedError,
  validationError,
} = await import("../../src/errors/app-error.ts");
const { errorHandler } = await import("../../src/errors/error-handler.ts");
const { Prisma } = await import("../../prisma/generated/client.ts");

const buatMockResponse = () => {
  const hasil = { statusCode: 0, body: undefined as unknown };
  const res = {
    status(code: number) {
      hasil.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      hasil.body = payload;
      return this;
    },
  } as unknown as Response;
  return { hasil, res };
};

describe("Keamanan Password (scrypt) & JWT", () => {
  it("menghasilkan hash scrypt ber-salt unik dan memverifikasi dengan aman", async () => {
    const hash1 = await hashPassword("rahasia123");
    const hash2 = await hashPassword("rahasia123");

    assert.match(hash1, /^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
    assert.notEqual(hash1, hash2);
    assert.equal(await verifikasiPassword("rahasia123", hash1), true);
    assert.equal(await verifikasiPassword("salah-password", hash1), false);
  });

  it("membuat dan memverifikasi token JWT serta menolak token rusak", () => {
    const token = buatToken({ sub: 24, role: "dosen" });
    assert.deepEqual(verifikasiToken(token), { sub: 24, role: "dosen" });
    assert.equal(verifikasiToken(`${token}tampered`), null);
  });
});

describe("Pemetaan Error Terpusat (errorHandler)", () => {
  it("memetakan seluruh kode AppError ke status HTTP yang sesuai beserta requestId", () => {
    const daftar = [
      { err: validationError(["x"], "Bad input"), expectedStatus: 400, expectedCode: "VALIDATION_ERROR" },
      { err: unauthorizedError(), expectedStatus: 401, expectedCode: "UNAUTHORIZED" },
      { err: forbiddenError(), expectedStatus: 403, expectedCode: "FORBIDDEN" },
      { err: notFoundError(), expectedStatus: 404, expectedCode: "NOT_FOUND" },
      { err: conflictError(), expectedStatus: 409, expectedCode: "CONFLICT" },
      { err: rateLimitedError(), expectedStatus: 429, expectedCode: "RATE_LIMITED" },
    ];

    for (const item of daftar) {
      const { hasil, res } = buatMockResponse();
      errorHandler(item.err, { requestId: "req-uji-123" } as unknown as Request, res, (() => {}) as NextFunction);
      const body = hasil.body as Record<string, unknown>;
      assert.equal(hasil.statusCode, item.expectedStatus);
      assert.equal(body.success, false);
      assert.equal(body.code, item.expectedCode);
      assert.equal(body.requestId, "req-uji-123");
    }
  });

  it("memetakan Prisma P2002 menjadi 409 CONFLICT dan P2025 menjadi 404 NOT_FOUND", () => {
    const p2002 = new Prisma.PrismaClientKnownRequestError("Unique", { code: "P2002", clientVersion: "7" });
    const { hasil: h1, res: r1 } = buatMockResponse();
    errorHandler(p2002, { requestId: "req-p2002" } as unknown as Request, r1, (() => {}) as NextFunction);
    assert.equal(h1.statusCode, 409);
    assert.equal((h1.body as Record<string, unknown>).code, "CONFLICT");

    const p2025 = new Prisma.PrismaClientKnownRequestError("NotFound", { code: "P2025", clientVersion: "7" });
    const { hasil: h2, res: r2 } = buatMockResponse();
    errorHandler(p2025, { requestId: "req-p2025" } as unknown as Request, r2, (() => {}) as NextFunction);
    assert.equal(h2.statusCode, 404);
    assert.equal((h2.body as Record<string, unknown>).code, "NOT_FOUND");
  });
});

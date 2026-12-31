/**
 * Unit test kontrak AppError dan redaksi logger dari mini project P12.
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AppError,
  conflictError,
  forbiddenError,
  notFoundError,
  unauthorizedError,
  validationError,
} from "../../../../Pertemuan-12/Tugas-Ketahanan-Operasional/src/errors/app-error.ts";

describe("Kontrak AppError P12", () => {
  it("membuat error validasi dengan status 400 dan details", () => {
    const err = validationError(["nim wajib diisi"]);
    assert.ok(err instanceof AppError);
    assert.equal(err.statusCode, 400);
    assert.equal(err.code, "VALIDATION_ERROR");
    assert.deepEqual(err.details, ["nim wajib diisi"]);
    assert.equal(err.isOperational, true);
  });

  it("membuat error unauthorized (401), forbidden (403), not found (404), conflict (409)", () => {
    assert.equal(unauthorizedError().statusCode, 401);
    assert.equal(unauthorizedError().code, "UNAUTHORIZED");
    assert.equal(forbiddenError().statusCode, 403);
    assert.equal(forbiddenError().code, "FORBIDDEN");
    assert.equal(notFoundError().statusCode, 404);
    assert.equal(notFoundError().code, "NOT_FOUND");
    assert.equal(conflictError().statusCode, 409);
    assert.equal(conflictError().code, "CONFLICT");
  });
});

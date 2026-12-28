import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AppError,
  conflictError,
  forbiddenError,
  internalError,
  notFoundError,
  unauthorizedError,
  validationError,
} from "../../src/errors/app-error.ts";

describe("Kontrak AppError UAS", () => {
  it("membuat VALIDATION_ERROR (400) dengan details dan isOperational=true", () => {
    const err = validationError(["nim wajib diisi"]);
    assert.ok(err instanceof AppError);
    assert.equal(err.statusCode, 400);
    assert.equal(err.code, "VALIDATION_ERROR");
    assert.deepEqual(err.details, ["nim wajib diisi"]);
    assert.equal(err.isOperational, true);
  });

  it("membuat helper status standar lain dengan kode stabil", () => {
    assert.equal(unauthorizedError().statusCode, 401);
    assert.equal(unauthorizedError().code, "UNAUTHORIZED");
    assert.equal(forbiddenError().statusCode, 403);
    assert.equal(forbiddenError().code, "FORBIDDEN");
    assert.equal(notFoundError().statusCode, 404);
    assert.equal(notFoundError().code, "NOT_FOUND");
    assert.equal(conflictError().statusCode, 409);
    assert.equal(conflictError().code, "CONFLICT");
    assert.equal(internalError().statusCode, 500);
    assert.equal(internalError().code, "INTERNAL");
    assert.equal(internalError().isOperational, false);
  });
});

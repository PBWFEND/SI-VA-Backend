import test from "node:test";
import assert from "node:assert/strict";
import { conflictError } from "../../src/errors/app-error.ts";

test("conflictError - kode error tetap CONFLICT", () => {
  const error = conflictError();

  assert.equal(error.statusCode, 409);
  assert.equal(error.code, "CONFLICT");
});
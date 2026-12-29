import test from "node:test";
import assert from "node:assert/strict";
import {
  AppError,
  NotFoundError,
  conflictError,
  forbiddenError,
  notFoundError,
  unauthorizedError,
  validationError,
} from "./src/errors.ts";
import { log, redact } from "./src/logger.ts";
import { errorHandler, notFound, prismaError, requestContext } from "./src/middleware.ts";
import type { Request, Response, NextFunction } from "express";

function createMockRes() {
  const headers = new Map<string, string>();
  const finishListeners: Array<() => void> = [];
  let statusCode = 200;
  let jsonBody: unknown;

  const res = {
    headersSent: false,
    setHeader(name: string, value: string) {
      headers.set(name.toLowerCase(), value);
    },
    getHeader(name: string) {
      return headers.get(name.toLowerCase());
    },
    on(event: string, listener: () => void) {
      if (event === "finish") finishListeners.push(listener);
    },
    status(code: number) {
      statusCode = code;
      return res;
    },
    json(body: unknown) {
      jsonBody = body;
      res.headersSent = true;
      return res;
    },
  } as unknown as Response;

  return {
    res,
    headers,
    getStatusCode: () => statusCode,
    getJsonBody: () => jsonBody,
    triggerFinish: () => finishListeners.forEach((fn) => fn()),
  };
}

test("AppError helpers mengembalikan status HTTP dan kode yang sesuai", () => {
  assert.equal(validationError("NIM wajib").statusCode, 400);
  assert.equal(validationError("NIM wajib").code, "VALIDATION_ERROR");
  assert.equal(unauthorizedError().statusCode, 401);
  assert.equal(unauthorizedError().code, "UNAUTHORIZED");
  assert.equal(forbiddenError().statusCode, 403);
  assert.equal(forbiddenError().code, "FORBIDDEN");
  assert.equal(notFoundError().statusCode, 404);
  assert.equal(notFoundError().code, "NOT_FOUND");
  assert.ok(new NotFoundError() instanceof AppError);
  assert.equal(conflictError().statusCode, 409);
  assert.equal(conflictError().code, "CONFLICT");
});

test("prismaError memetakan P2002, P2025, P2003, dan kode P1*/P2* lainnya", () => {
  assert.equal(prismaError({ code: "P2002" })?.statusCode, 409);
  assert.equal(prismaError({ code: "P2002" })?.code, "CONFLICT");
  assert.equal(prismaError({ code: "P2025" })?.statusCode, 404);
  assert.equal(prismaError({ code: "P2025" })?.code, "NOT_FOUND");
  assert.equal(prismaError({ code: "P2003" })?.statusCode, 400);
  assert.equal(prismaError({ code: "P2003" })?.code, "VALIDATION_ERROR");
  assert.equal(prismaError({ code: "P1001" })?.statusCode, 500);
  assert.equal(prismaError({ code: "P1001" })?.code, "DATABASE_ERROR");
});

test("logger redact menyamarkan password, token, authorization, cookie, secret, apiKey", () => {
  const out = redact({
    email: "marsya@example.com",
    password: "secret-password",
    token: "abc",
    nested: { authorization: "Bearer xyz", cookie: "sid=1", apiKey: "k-123", secret: "s" },
  }) as Record<string, any>;

  assert.equal(out.email, "marsya@example.com");
  assert.equal(out.password, "[REDACTED]");
  assert.equal(out.token, "[REDACTED]");
  assert.equal(out.nested.authorization, "[REDACTED]");
  assert.equal(out.nested.cookie, "[REDACTED]");
  assert.equal(out.nested.apiKey, "[REDACTED]");
  assert.equal(out.nested.secret, "[REDACTED]");
});

test("logger menghormati hierarki LOG_LEVEL: debug < info < warn < error < silent", () => {
  const prev = process.env.LOG_LEVEL;
  try {
    process.env.LOG_LEVEL = "debug";
    assert.ok(log("debug", "t.debug"));
    assert.ok(log("info", "t.info"));
    assert.ok(log("warn", "t.warn"));
    assert.ok(log("error", "t.error"));

    process.env.LOG_LEVEL = "warn";
    assert.equal(log("debug", "t.debug"), null);
    assert.equal(log("info", "t.info"), null);
    assert.ok(log("warn", "t.warn"));
    assert.ok(log("error", "t.error"));

    process.env.LOG_LEVEL = "error";
    assert.equal(log("debug", "t.debug"), null);
    assert.equal(log("info", "t.info"), null);
    assert.equal(log("warn", "t.warn"), null);
    assert.ok(log("error", "t.error"));

    process.env.LOG_LEVEL = "silent";
    assert.equal(log("error", "t.error"), null);
  } finally {
    if (prev === undefined) delete process.env.LOG_LEVEL;
    else process.env.LOG_LEVEL = prev;
  }
});

test("requestContext menetapkan X-Request-Id dan errorHandler menyertakan requestId", () => {
  const req = {
    method: "GET",
    path: "/api/absensi/abc",
    header: (name: string) => (name.toLowerCase() === "x-request-id" ? "req-uji-123" : undefined),
  } as unknown as Request;
  const mock = createMockRes();
  const next: NextFunction = () => {};

  requestContext(req, mock.res, next);
  assert.equal(mock.res.getHeader("X-Request-Id"), "req-uji-123");

  errorHandler(validationError("ID tidak valid", { field: "id" }), req, mock.res, next);
  assert.equal(mock.getStatusCode(), 400);
  const body = mock.getJsonBody() as Record<string, unknown>;
  assert.equal(body.success, false);
  assert.equal(body.code, "VALIDATION_ERROR");
  assert.equal(body.requestId, "req-uji-123");
  assert.deepEqual(body.details, { field: "id" });

  let notFoundErr: unknown;
  notFound(req, mock.res, (err: unknown) => {
    notFoundErr = err;
  });
  assert.ok(notFoundErr instanceof AppError);
  assert.equal((notFoundErr as AppError).statusCode, 404);
  mock.triggerFinish();
});

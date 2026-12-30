/**
 * Latihan 2 P12 (§17.2):
 * Memverifikasi kode error FORBIDDEN, fungsi pembuat forbiddenError(), dan pemetaannya di error handler.
 */
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { app } from "../../Tugas-Ketahanan-Operasional/app.ts";
import { forbiddenError } from "../../Tugas-Ketahanan-Operasional/src/errors/app-error.ts";

let server: Server;
let baseUrl = "";

before(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
});

describe("P12 Latihan 2 — Kode Error FORBIDDEN", () => {
  it("forbiddenError() membentuk AppError 403 dengan code FORBIDDEN", () => {
    const err = forbiddenError("Akses ditolak");
    assert.equal(err.statusCode, 403);
    assert.equal(err.code, "FORBIDDEN");
    assert.equal(err.isOperational, true);
  });

  it("error handler memetakan forbiddenError ke HTTP 403", async () => {
    const res = await fetch(`${baseUrl}/api/admin-only`);
    const body = (await res.json()) as any;
    assert.equal(res.status, 403);
    assert.equal(body.code, "FORBIDDEN");
    assert.ok(body.requestId);
  });
});

/**
 * Latihan 1 P12 (§17.1):
 * Menguji endpoint GET /api/buku/:id yang memakai AppError NOT_FOUND (404) dan VALIDATION_ERROR (400).
 */
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { app } from "../../Tugas-Ketahanan-Operasional/app.ts";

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

describe("P12 Latihan 1 — GET /api/buku/:id dengan AppError NOT_FOUND", () => {
  it("mengembalikan 200 untuk ID yang tersedia", async () => {
    const res = await fetch(`${baseUrl}/api/buku/1`);
    const body = (await res.json()) as any;
    assert.equal(res.status, 200);
    assert.equal(body.data.id, 1);
  });

  it("mengembalikan 404 dengan code NOT_FOUND untuk ID yang tidak ada", async () => {
    const res = await fetch(`${baseUrl}/api/buku/999`);
    const body = (await res.json()) as any;
    assert.equal(res.status, 404);
    assert.equal(body.code, "NOT_FOUND");
    assert.equal(body.requestId, res.headers.get("x-request-id"));
  });

  it("mengembalikan 400 VALIDATION_ERROR untuk ID non-numerik", async () => {
    const res = await fetch(`${baseUrl}/api/buku/abc`);
    const body = (await res.json()) as any;
    assert.equal(res.status, 400);
    assert.equal(body.code, "VALIDATION_ERROR");
  });
});

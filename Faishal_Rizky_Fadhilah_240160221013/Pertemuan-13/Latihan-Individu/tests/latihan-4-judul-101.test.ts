/**
 * Latihan 4 P13 (§19.4):
 * Menguji judul sepanjang 101 karakter ditolak dengan HTTP 400.
 */
import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { app, resetStore } from "../../Tugas-Test-Suite-Endpoint-Utama/app.ts";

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

beforeEach(() => resetStore());
after(async () => {
  await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
});

describe("P13 Latihan 4 — Judul 101 karakter ditolak 400", () => {
  it("judul tepat 100 diterima (201), judul 101 ditolak (400)", async () => {
    const ok = await fetch(`${baseUrl}/api/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: "A".repeat(100), penulis: "Faishal", stok: 1 }),
    });
    assert.equal(ok.status, 201);

    const fail = await fetch(`${baseUrl}/api/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: "B".repeat(101), penulis: "Faishal", stok: 1 }),
    });
    const body = (await fail.json()) as { code: string };
    assert.equal(fail.status, 400);
    assert.equal(body.code, "VALIDATION_ERROR");
  });
});

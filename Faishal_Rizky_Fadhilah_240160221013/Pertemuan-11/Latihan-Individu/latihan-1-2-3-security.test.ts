import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";

process.env.CORS_ORIGIN = "http://localhost:5173";
process.env.RATE_LIMIT_POST_BUKU_MAX = "3";

const { app, resetSecurityState } = await import("../Tugas-Keamanan-API/app.ts");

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

beforeEach(() => resetSecurityState());

after(async () => {
  if (server) await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
});

describe("Latihan Individu P11 (1, 2, 3)", () => {
  it("Latihan 1: batas laju ketat pada POST /api/buku menghasilkan 429", async () => {
    const body = JSON.stringify({ judul: "Backend Node", penulis: "Faishal", stok: 1 });
    for (let i = 0; i < 3; i++) {
      assert.equal((await fetch(`${baseUrl}/api/buku`, { method: "POST", headers: { "Content-Type": "application/json" }, body })).status, 201);
    }
    assert.equal((await fetch(`${baseUrl}/api/buku`, { method: "POST", headers: { "Content-Type": "application/json" }, body })).status, 429);
  });

  it("Latihan 2: judul kurang dari 3 karakter ditolak 400", async () => {
    const r = await fetch(`${baseUrl}/api/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: "JS", penulis: "Faishal", stok: 1 }),
    });
    assert.equal(r.status, 400);
  });

  it("Latihan 3: Origin tidak terdaftar tidak menerima Access-Control-Allow-Origin", async () => {
    const r = await fetch(`${baseUrl}/health`, { headers: { Origin: "https://untrusted.example.com" } });
    assert.equal(r.headers.get("access-control-allow-origin"), null);
  });
});
